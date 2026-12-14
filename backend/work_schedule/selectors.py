from datetime import timedelta

from django.utils import timezone


def weekly_schedule(staff):
    today = timezone.localdate()
    end = today + timedelta(days=13)
    days = {
        item.date.weekday(): item
        for item in staff.daily_schedules.filter(date__range=(today, end)).prefetch_related(
            "working_intervals"
        )
    }
    result = []
    for weekday in range(7):
        day = days.get(weekday)
        intervals = list(day.working_intervals.all()) if day else []
        result.append(
            {
                "id": str(day.pk) if day else None,
                "weekday": weekday,
                "is_day_off": not day.is_working if day else weekday >= 5,
                "start_time": intervals[0].start_time.strftime("%H:%M") if intervals else None,
                "end_time": intervals[-1].end_time.strftime("%H:%M") if intervals else None,
                "break_start": intervals[0].end_time.strftime("%H:%M") if len(intervals) > 1 else None,
                "break_end": intervals[1].start_time.strftime("%H:%M") if len(intervals) > 1 else None,
            }
        )
    return result
