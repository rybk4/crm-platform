from datetime import timedelta
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from organizations.models import Branch, Organization
from services.models import Service, ServiceCategory, StaffService
from staff.models import Staff
from .models import Appointment, Client, Deal
from .services.appointments import create_appointment


class OperationsApiTests(TestCase):
    def setUp(self):
        self.organization = Organization.objects.create(name="Тест", phone="+77001112233")
        self.branch = Branch.objects.create(organization=self.organization, name="Центр")
        self.user = get_user_model().objects.create_user(
            username="owner", organization=self.organization, active_branch=self.branch
        )
        category = ServiceCategory.objects.create(name="Стрижки", code="cuts")
        self.staff = Staff.objects.create(
            name="Алия", surname="Ким", organization=self.organization, branch=self.branch
        )
        self.service = Service.objects.create(
            organization=self.organization,
            category=category,
            name="Стрижка",
            duration_minutes=60,
            price="12000",
        )
        StaffService.objects.create(staff=self.staff, service=self.service)
        self.client = Client.objects.create(
            organization=self.organization, first_name="Анна", phone_number="+77005554433"
        )
        self.api = APIClient()
        self.api.force_authenticate(self.user)

    def test_appointment_creates_deal_and_appears_in_analytics(self):
        starts_at = timezone.now() - timedelta(days=1)
        response = self.api.post(
            "/api/appointments/",
            {
                "specialist": str(self.staff.pk),
                "service": str(self.service.pk),
                "client": str(self.client.pk),
                "starts_at": starts_at.isoformat(),
                "status": "completed",
                "comment": "",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["duration_minutes"], 60)
        self.assertIsNotNone(response.data["deal"])

        analytics = self.api.get("/api/analytics/summary/?period=30")
        self.assertEqual(analytics.status_code, 200)
        self.assertEqual(analytics.data["appointments"]["value"], 1)

    def test_analytics_supports_day_and_year(self):
        for period in (1, 365):
            result = self.api.get(f"/api/analytics/summary/?period={period}")
            self.assertEqual(result.status_code, 200)
            self.assertEqual(result.data["period_days"], period)

    def test_analytics_date_and_specialist_filter(self):
        starts_at = timezone.now() - timedelta(days=2)
        created = self.api.post("/api/appointments/", {
            "specialist": str(self.staff.pk), "service": str(self.service.pk),
            "client": str(self.client.pk), "starts_at": starts_at.isoformat(),
            "status": "completed", "comment": "",
        }, format="json")
        self.assertEqual(created.status_code, 201, created.data)
        selected_day = timezone.localtime(starts_at).date().isoformat()
        params = {"period": 1, "date": selected_day, "specialist": str(self.staff.pk)}
        result = self.api.get("/api/analytics/summary/", params)
        self.assertEqual(result.data["appointments"]["value"], 1)
        params["date"] = (timezone.localtime(starts_at).date() + timedelta(days=1)).isoformat()
        result = self.api.get("/api/analytics/summary/", params)
        self.assertEqual(result.data["appointments"]["value"], 0)
        params["date"] = selected_day
        params["specialist"] = "00000000-0000-0000-0000-000000000000"
        result = self.api.get("/api/analytics/summary/", params)
        self.assertEqual(result.data["appointments"]["value"], 0)
        self.assertEqual(self.api.get("/api/analytics/summary/?date=2026-99-99").status_code, 400)
        self.assertEqual(self.api.get("/api/analytics/summary/?specialist=invalid").status_code, 400)

    def test_client_data_is_isolated_by_organization(self):
        other = Organization.objects.create(name="Чужая")
        Client.objects.create(organization=other, first_name="Скрытый", phone_number="+77009998877")
        response = self.api.get("/api/clients/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["name"], "Анна")

    def test_deal_payment_completes_appointment(self):
        appointment = self.api.post(
            "/api/appointments/",
            {
                "specialist": str(self.staff.pk),
                "service": str(self.service.pk),
                "client": str(self.client.pk),
                "starts_at": (timezone.now() + timedelta(days=2)).isoformat(),
                "status": "confirmed",
                "comment": "",
            },
            format="json",
        )
        method = self.api.post(
            "/api/payment-methods/",
            {"name": "Карта", "commission": "1.5", "commission_type": "percent", "is_active": True},
            format="json",
        )
        paid = self.api.patch(
            f'/api/deals/{appointment.data["deal"]}/close/',
            {"payment_method": method.data["id"], "discount": "500", "comment": "Оплачено"},
            format="json",
        )

        self.assertEqual(paid.status_code, 200, paid.data)
        appointment = self.api.get(f'/api/appointments/{appointment.data["id"]}/')
        self.assertEqual(appointment.data["status"], "completed")
        self.assertEqual(appointment.data["deal_status"], "paid")

    def test_campaign_is_queued_when_webhook_is_not_configured(self):
        response = self.api.post(
            "/api/campaigns/",
            {
                "title": "Возвращайтесь",
                "message": "Дарим скидку на следующий визит",
                "recipients": ["+77005554433"],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["status"], "queued")
        self.assertEqual(response.data["success_count"], 0)


    def test_booking_overlap_rejects_second_write_without_orphan_deal(self):
        starts_at = timezone.now() + timedelta(days=2)
        booking = {
            "specialist": str(self.staff.pk), "service": str(self.service.pk),
            "client": str(self.client.pk), "starts_at": starts_at.isoformat(),
        }
        first = self.api.post("/api/appointments/", booking, format="json")
        self.assertEqual(first.status_code, 201, first.data)
        clash = self.api.post("/api/appointments/", booking, format="json")
        self.assertEqual(clash.status_code, 400, clash.data)
        self.assertIsInstance(clash.data["starts_at"], list)
        self.assertEqual(len(clash.data["starts_at"]), 1)
        self.assertEqual(Deal.objects.count(), 1)
        booking["starts_at"] = (starts_at + timedelta(hours=1)).isoformat()
        next_slot = self.api.post("/api/appointments/", booking, format="json")
        self.assertEqual(next_slot.status_code, 201, next_slot.data)

    def test_client_statistics_are_not_multiplied_by_service_and_date_filters(self):
        starts_at = timezone.now() - timedelta(days=2)
        for delta in (0, 2):
            Appointment.objects.create(
                organization=self.organization, branch=self.branch, specialist=self.staff,
                service=self.service, client=self.client,
                starts_at=starts_at + timedelta(hours=delta),
                ends_at=starts_at + timedelta(hours=delta + 1), status=Appointment.Status.COMPLETED,
                price=12000,
            )
        Appointment.objects.first().delete()
        response = self.api.get("/api/clients/", {
            "service": str(self.service.pk), "visit_date": starts_at.date().isoformat(),
        })
        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data[0]["visits_count"], 1)
        self.assertEqual(float(response.data[0]["total_spent"]), 12000)
        self.assertEqual(len(response.data[0]["recent_visits"]), 1)

    @override_settings(CRM_CAMPAIGN_WEBHOOK_URL="https://example.invalid/webhook")
    @patch("operations.services.campaigns.deliver_campaign", return_value=1)
    def test_campaign_delivery_adapter_result_appears_in_api(self, delivery):
        response = self.api.post("/api/campaigns/", {
            "title": "Title", "message": "Message", "recipients": ["+77005554433"],
        }, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["status"], "sent")
        self.assertEqual(response.data["success_count"], 1)
        delivery.assert_called_once()

    @patch("operations.services.appointments.Appointment.objects.create", side_effect=RuntimeError)
    def test_booking_does_not_leave_deal_if_save_fails(self, _create):
        with self.assertRaises(RuntimeError):
            create_appointment(actor=self.user, data={
                "specialist": self.staff, "service": self.service, "client": self.client,
                "starts_at": timezone.now() + timedelta(days=1),
            })
        self.assertFalse(Deal.objects.exists())
