from datetime import timedelta

from django.db import transaction
from django.utils import timezone

from .models import DailySchedule, DailyWorkingInterval


@transaction.atomic
def replace_weekly_schedule(*, staff, schedule):
    if not schedule:
        return
    by_weekday = {item["weekday"]: item for item in schedule}
    today = timezone.localdate()
    for offset in range(56):
        date = today + timedelta(days=offset)
        weekday = date.weekday()
        if weekday not in by_weekday:
            continue
        config = by_weekday[weekday]
        day, _ = DailySchedule.objects.update_or_create(
            staff=staff,
            date=date,
            defaults={"is_working": not config["is_day_off"]},
        )
        day.working_intervals.all().delete()
        if config["is_day_off"]:
            continue
        intervals = []
        start = config.get("start_time")
        end = config.get("end_time")
        break_start = config.get("break_start")
        break_end = config.get("break_end")
        if break_start and break_end:
            intervals = [(start, break_start), (break_end, end)]
        else:
            intervals = [(start, end)]
        DailySchedule.validate_intervals(intervals)
        DailyWorkingInterval.objects.bulk_create(
            [DailyWorkingInterval(daily_schedule=day, start_time=item[0], end_time=item[1]) for item in intervals]
        )
