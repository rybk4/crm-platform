from django.conf import settings

from ..gateways import deliver_campaign
from ..models import Campaign


def create_campaign(*, actor, data):
    recipients = data.get("recipients", [])
    status = Campaign.Status.QUEUED
    success_count = 0
    if settings.CRM_CAMPAIGN_WEBHOOK_URL:
        try:
            success_count = deliver_campaign(
                url=settings.CRM_CAMPAIGN_WEBHOOK_URL,
                token=settings.CRM_CAMPAIGN_WEBHOOK_TOKEN,
                title=data["title"],
                message=data["message"],
                recipients=recipients,
            )
            status = Campaign.Status.SENT
        except (OSError, ValueError, TypeError, AttributeError):
            status = Campaign.Status.FAILED
    return Campaign.objects.create(
        **data,
        organization_id=actor.organization_id,
        created_user=actor,
        status=status,
        total_recipients=len(recipients),
        success_count=max(0, min(success_count, len(recipients))),
    )
