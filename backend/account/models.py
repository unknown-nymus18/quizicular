from datetime import timedelta

from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone

# Create your models here.


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    total_score = models.IntegerField(default=0)
    # Days in a row with a quiz, up to last_quiz_date. Show current_streak instead:
    # this one is not reset until the next quiz.
    streak = models.IntegerField(default=0)
    last_quiz_date = models.DateField(null=True, blank=True)
    quizzes_completed = models.IntegerField(default=0)

    # No longer used: streaks count quizzes, not visits
    last_logged = models.DateTimeField(default=timezone.now)

    @property
    def current_streak(self):
        """The streak as of today: 0 once a whole day has gone by without a quiz"""
        yesterday = timezone.localdate() - timedelta(days=1)
        if self.last_quiz_date is None or self.last_quiz_date < yesterday:
            return 0
        return self.streak

    def count_quiz_day(self, day):
        """Update the streak for a quiz finished on this date. Does not save."""
        if self.last_quiz_date is not None and day <= self.last_quiz_date:
            return  # That day already counts
        if self.last_quiz_date == day - timedelta(days=1):
            self.streak += 1
        else:
            self.streak = 1
        self.last_quiz_date = day


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.create(user=instance)

@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    try:
        instance.userprofile.save()
    except UserProfile.DoesNotExist:
        UserProfile.objects.create(user=instance)