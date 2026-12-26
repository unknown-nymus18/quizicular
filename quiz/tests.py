from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from .models import QuizAttempt


class StoreQuizAttemptTests(TestCase):
    url = '/api/quiz/attempts/'

    def setUp(self):
        self.user = User.objects.create_user('ama', password='pw')
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def submit(self, correct, total):
        quiz = [
            {
                'question': f'Q{i}',
                'choices': ['A', 'B', 'C', 'D'],
                'answer_index': 0,
                'chosen_answer': 0 if i < correct else 1,
            }
            for i in range(total)
        ]
        return self.client.post(
            self.url,
            {'topic': 'Python', 'difficulty': 'easy', 'ai_generated_quiz': quiz},
            format='json',
        )

    def test_score_is_always_out_of_ten(self):
        cases = [(5, 5, 10), (20, 20, 10), (4, 5, 8), (19, 20, 9), (0, 5, 0)]
        for correct, total, expected in cases:
            with self.subTest(correct=correct, total=total):
                response = self.submit(correct, total)
                self.assertEqual(response.status_code, 201)
                self.assertEqual(response.data['quiz_attempt']['score'], expected)

    def test_updates_profile_totals(self):
        self.submit(5, 5)
        self.submit(4, 5)
        self.user.userprofile.refresh_from_db()
        self.assertEqual(self.user.userprofile.total_score, 18)
        self.assertEqual(self.user.userprofile.quizzes_completed, 2)

    def test_unanswerable_question_is_not_correct(self):
        response = self.client.post(
            self.url,
            {'topic': 'x', 'difficulty': 'easy', 'ai_generated_quiz': [{}]},
            format='json',
        )
        self.assertEqual(response.data['quiz_attempt']['score'], 0)

    def test_rejects_invalid_quiz(self):
        for quiz in ([], ['nope']):
            response = self.client.post(
                self.url,
                {'topic': 'x', 'difficulty': 'easy', 'ai_generated_quiz': quiz},
                format='json',
            )
            self.assertEqual(response.status_code, 400)

    def test_requires_login(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.submit(5, 5).status_code, 403)
        self.assertEqual(QuizAttempt.objects.count(), 0)
