from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from threading import Barrier

from django.contrib.auth import get_user_model
from django.db import connections
from django.test import TransactionTestCase, skipUnlessDBFeature
from django.utils import timezone

from core.domain import DomainValidationError
from organizations.models import Branch, Organization
from services.models import Service, ServiceCategory
from staff.models import Staff

from .models import Appointment, Client, Deal
from .services.appointments import create_appointment


class ConcurrentBookingTests(TransactionTestCase):
    @skipUnlessDBFeature("has_select_for_update")
    def test_only_one_booking_and_deal_for_two_writes_to_same_slot(self):
        organization = Organization.objects.create(name="Concurrent booking")
        branch = Branch.objects.create(organization=organization, name="Branch")
        user = get_user_model().objects.create_user(username="owner", organization=organization)
        staff = Staff.objects.create(organization=organization, branch=branch, name="Staff")
        category = ServiceCategory.objects.create(name="Category", code="concurrent-booking")
        service = Service.objects.create(
            organization=organization, category=category, name="Service",
            duration_minutes=60, price=12000,
        )
        client = Client.objects.create(
            organization=organization, first_name="Client", phone_number="+77005554433"
        )
        starts_at = timezone.now() + timedelta(days=1)
        barrier = Barrier(2, timeout=10)

        def book():
            try:
                barrier.wait()
                create_appointment(
                    actor=user,
                    data={"specialist": staff, "service": service, "client": client, "starts_at": starts_at},
                )
                return "created"
            except DomainValidationError as error:
                self.assertIn("starts_at", error.details)
                return "conflict"
            finally:
                connections.close_all()

        with ThreadPoolExecutor(max_workers=2) as pool:
            outcomes = list(pool.map(lambda _: book(), range(2)))
        self.assertCountEqual(outcomes, ["created", "conflict"])
        self.assertEqual(Appointment.objects.count(), 1)
        self.assertEqual(Deal.objects.count(), 1)
