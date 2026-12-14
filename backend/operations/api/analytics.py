from uuid import UUID

from django.utils.dateparse import parse_date
from rest_framework.response import Response
from rest_framework.views import APIView

from ..selectors.analytics import PERIODS, analytics_summary


class AnalyticsSummaryView(APIView):
    def get(self, request):
        try:
            period = int(request.query_params.get("period", 30))
        except ValueError:
            period = 30
        try:
            selected_date = parse_date(request.query_params.get("date", ""))
        except ValueError:
            return Response({"date": ["Invalid date."]}, status=400)
        specialist = request.query_params.get("specialist")
        try:
            specialist_id = UUID(specialist) if specialist else None
        except ValueError:
            return Response({"specialist": ["Invalid specialist identifier."]}, status=400)

        return Response(analytics_summary(
            organization=request.user.organization,
            period=period if period in PERIODS else 30,
            selected_date=selected_date,
            specialist_id=specialist_id,
        ))
