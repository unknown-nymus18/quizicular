import json
from unittest.mock import patch

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from rest_framework.test import APIClient

from .models import QuizAttempt
from .text_files import MAX_CHARACTERS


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


@patch('quiz.views.requests.post')
class GenerateQuizTests(TestCase):
    questions = [{'question': 'Q', 'choices': ['A', 'B'], 'answer_index': 0}]

    def generate(self, post, content=None, name='notes.txt'):
        """Returns the response and the prompt sent to the AI (None if not called)"""
        post.return_value.json.return_value = {
            'choices': [{'message': {'content': json.dumps(self.questions)}}]
        }
        data = {'topic': 'notes', 'difficulty': 'easy', 'questions_number': 1}
        if content is not None:
            data['file'] = SimpleUploadedFile(name, content)
        response = APIClient().post('/api/quiz/', data, format='multipart')
        prompt = post.call_args.kwargs['json']['messages'][1]['content'] if post.called else None
        return response, prompt

    def test_topic_only(self, post):
        response, prompt = self.generate(post)
        self.assertEqual(response.data['ai_generated_quiz'], self.questions)
        self.assertIn('about "notes"', prompt)
        self.assertNotIn('<document>', prompt)

    def test_uses_file_text(self, post):
        text = 'Kente comes from Ghana \u2013 caf\u00e9'
        for encoding in ('utf-8', 'utf-8-sig', 'utf-16', 'cp1252'):
            with self.subTest(encoding=encoding):
                response, prompt = self.generate(post, text.encode(encoding))
                self.assertEqual(response.data['ai_generated_quiz'], self.questions)
                self.assertIn(f'<document>\n{text}\n</document>', prompt)

    def test_accepts_longest_file(self, post):
        response, _ = self.generate(post, b'a' * MAX_CHARACTERS)
        self.assertEqual(response.status_code, 200)

    def test_rejects_unusable_files(self, post):
        cases = [
            ('notes.pdf', b'text', 'Only text files'),
            ('notes.txt', b'  \n', 'empty'),
            ('notes.txt', b'a' * (MAX_CHARACTERS + 1), 'too long'),
            ('notes.txt', b'a' * (MAX_CHARACTERS * 4 + 1), 'too long'),
            ('notes.txt', b'PK\x03\x04\x00\x00', 'could not be read'),
        ]
        for name, content, message in cases:
            with self.subTest(message=message, size=len(content)):
                response, prompt = self.generate(post, content, name)
                self.assertEqual(response.status_code, 400)
                self.assertIn(message, response.data['error'])
                self.assertIsNone(prompt)
