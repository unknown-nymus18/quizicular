from datetime import datetime, timedelta, timezone
from importlib import import_module
from unittest.mock import patch

from django.apps import apps
from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from quiz.models import QuizAttempt

from .models import UserProfile

QUIZ = {
    'topic': 'Python',
    'difficulty': 'easy',
    'ai_generated_quiz': [
        {'question': 'Q', 'choices': ['A', 'B', 'C', 'D'], 'answer_index': 0, 'chosen_answer': 0},
    ],
}


class StreakTests(TestCase):
    def setUp(self):
        patcher = patch('django.utils.timezone.now')
        self.now = patcher.start()
        self.addCleanup(patcher.stop)
        self.go_to(0)
        self.user = User.objects.create_user('ama', password='pw')

    def go_to(self, day, hour=9):
        self.now.return_value = datetime(2026, 1, 1, tzinfo=timezone.utc) + timedelta(
            days=day, hours=hour
        )

    def client_now(self):
        """Loads the user again, like every real request does"""
        client = APIClient()
        client.force_authenticate(User.objects.get(pk=self.user.pk))
        return client

    def take_quiz(self, day, hour=9):
        self.go_to(day, hour)
        response = self.client_now().post('/api/quiz/attempts/', QUIZ, format='json')
        self.assertEqual(response.status_code, 201)
        return self.streak()

    def streak(self):
        response = self.client_now().get('/api/account/is_authenticated/')
        return response.data['profile']['streak']

    def test_first_quiz_starts_a_streak(self):
        self.assertEqual(self.streak(), 0)
        self.assertEqual(self.take_quiz(0), 1)

    def test_counts_days_in_a_row_at_any_hour(self):
        hours = [8, 22, 23, 1, 0]
        streaks = [self.take_quiz(day, hour) for day, hour in enumerate(hours)]
        self.assertEqual(streaks, [1, 2, 3, 4, 5])

    def test_more_quizzes_on_a_day_count_once(self):
        self.take_quiz(0, 9)
        self.assertEqual(self.take_quiz(0, 21), 1)
        self.assertEqual(self.take_quiz(1, 9), 2)

    def test_opening_the_app_changes_nothing(self):
        for day in range(3):
            self.go_to(day)
            self.assertEqual(self.streak(), 0)
        for day in range(3, 6):
            self.take_quiz(day, 9)
            self.go_to(day, 21)
            self.assertEqual(self.streak(), day - 2)

    def test_lasts_through_the_next_day(self):
        self.take_quiz(0)
        self.take_quiz(1)
        self.go_to(2, 23)
        self.assertEqual(self.streak(), 2)

    def test_missing_a_day_ends_it(self):
        self.take_quiz(0, 9)
        self.take_quiz(1, 23)
        # Only 26 hours later, but without a quiz on day 2
        self.go_to(3, 1)
        self.assertEqual(self.streak(), 0)
        self.assertEqual(self.take_quiz(3, 1), 1)

    def test_every_endpoint_agrees(self):
        self.take_quiz(0)
        for day, expected in [(1, 1), (30, 0)]:
            with self.subTest(day=day):
                self.go_to(day)
                client = self.client_now()
                self.assertEqual(self.streak(), expected)
                board = client.get('/api/account/leaderboard/').data['leaderboard']
                self.assertEqual(board[0]['streak'], expected)
                profile = client.get('/api/account/profile/').data['profile']
                self.assertEqual(profile['streak'], expected)
                user = client.get('/api/account/user-with-profile/').data
                self.assertEqual(user['userprofile']['streak'], expected)

    def test_recalculates_from_saved_quizzes(self):
        for day, hour in [(0, 9), (1, 9), (4, 9), (5, 1), (5, 23), (6, 12)]:
            self.go_to(day, hour)
            QuizAttempt.objects.create(
                user=self.user, topic='t', difficulty='easy', total_questions=1,
                correct_answers=1, score_percentage=100, quiz_data=[],
            )
        no_quizzes = User.objects.create_user('kofi', password='pw')
        UserProfile.objects.update(streak=99)

        migration = import_module('account.migrations.0003_recalculate_streaks')
        migration.recalculate_streaks(apps, None)

        self.assertEqual(self.streak(), 3)
        profile = UserProfile.objects.get(user=no_quizzes)
        self.assertEqual((profile.streak, profile.last_quiz_date), (0, None))
        self.assertEqual(self.take_quiz(7), 4)
