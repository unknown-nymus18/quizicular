from datetime import timedelta

from django.db import migrations
from django.utils import timezone


def recalculate_streaks(apps, schema_editor):
    """Streaks used to count visits. Work them out again from the saved quizzes."""
    UserProfile = apps.get_model('account', 'UserProfile')
    QuizAttempt = apps.get_model('quiz', 'QuizAttempt')

    for profile in UserProfile.objects.all():
        finished = QuizAttempt.objects.filter(user_id=profile.user_id)
        days = {
            timezone.localdate(completed_at)
            for completed_at in finished.values_list('completed_at', flat=True)
        }
        last = max(days, default=None)
        streak = 0
        while last is not None and last - timedelta(days=streak) in days:
            streak += 1
        UserProfile.objects.filter(pk=profile.pk).update(streak=streak, last_quiz_date=last)


class Migration(migrations.Migration):

    dependencies = [
        ('account', '0002_userprofile_last_quiz_date'),
        ('quiz', '0002_quizattempt_score'),
    ]

    operations = [
        # The old streaks are not kept, so going back leaves the new ones
        migrations.RunPython(recalculate_streaks, migrations.RunPython.noop),
    ]
