import io
import json
import zipfile
from unittest.mock import patch

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase, TestCase
from pypdf import PdfWriter
from rest_framework.test import APIClient

from .models import QuizAttempt
from .questions import is_correct
from .text_files import MAX_CHARACTERS, MAX_UPLOAD_BYTES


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

    def test_keeps_explanations(self):
        question = {'question': 'Q', 'choices': ['A', 'B'], 'answer_index': 0,
                    'chosen_answer': 1, 'explanation': 'Because A is right.'}
        self.client.post(
            self.url,
            {'topic': 'x', 'difficulty': 'easy', 'ai_generated_quiz': [question]},
            format='json',
        )
        self.assertEqual(QuizAttempt.objects.get().quiz_data, [question])

    def test_marks_every_question_type(self):
        quiz = [
            {'question': 'Q', 'choices': ['A', 'B'], 'answer_index': 1, 'chosen_answer': 1},
            {'type': 'true_false', 'question': 'Q', 'choices': ['True', 'False'],
             'answer_index': 1, 'chosen_answer': 0},
            {'type': 'fill_blank', 'question': '_____', 'answers': ['Accra'],
             'chosen_text': 'accra'},
            {'type': 'fill_blank', 'question': '_____', 'answers': ['Accra']},
        ]
        response = self.client.post(
            self.url,
            {'topic': 'x', 'difficulty': 'easy', 'ai_generated_quiz': quiz},
            format='json',
        )
        self.assertEqual(response.data['quiz_attempt']['correct_answers'], 2)
        self.assertEqual(response.data['quiz_attempt']['score'], 5)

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


class PastQuizTests(TestCase):
    questions = [{'question': 'Q', 'choices': ['A', 'B'], 'answer_index': 0, 'chosen_answer': 1}]

    def setUp(self):
        self.user = User.objects.create_user('ama', password='pw')
        self.attempt = self.add_attempt(self.user)
        self.others_attempt = self.add_attempt(User.objects.create_user('kofi', password='pw'))
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def add_attempt(self, user):
        return QuizAttempt.objects.create(
            user=user, topic='Cells', difficulty='easy', quiz_data=self.questions)

    def test_list_has_only_own_quizzes_without_questions(self):
        with self.assertNumQueries(1):
            response = self.client.get('/api/quiz/attempts/list/')
        self.assertEqual([quiz['id'] for quiz in response.data], [self.attempt.id])
        self.assertEqual(response.data[0]['topic'], 'Cells')
        self.assertNotIn('quiz_data', response.data[0])

    def test_opens_own_quiz_with_questions(self):
        response = self.client.get(f'/api/quiz/attempts/{self.attempt.id}/')
        self.assertEqual(response.data['quiz_data'], self.questions)

    def test_cannot_open_other_quizzes(self):
        url = f'/api/quiz/attempts/{self.others_attempt.id}/'
        self.assertEqual(self.client.get(url).status_code, 404)
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get(url).status_code, 403)


class MarkingTests(SimpleTestCase):
    def test_fill_blank(self):
        cases = [
            ('Mitochondria', ['mitochondria'], True),
            ('  the  Mitochondria. ', ['mitochondria'], True),
            ('cafe', ['Caf\u00e9'], True),
            ('NEWTONS', ["Newton's"], True),
            ('double helix', ['double-helix'], True),
            ('1000', ['1,000'], True),
            ('second', ['first', 'second'], True),
            ('abduction', ['adduction'], False),
            ('5', ['-5'], False),
            ('-5', ['\u22125'], True),
            ('double helix', ['double\u2013helix'], True),
            ('b^2-4ac', ['b\u00b2 - 4ac'], True),
            ('1/2', ['\u00bd'], True),
            ('x+1', ['x-1'], False),
            ('1.5', ['15'], False),
            ('a', ['A'], True),
            ('', ['x'], False),
            ('?', ['!'], False),
        ]
        for typed, answers, expected in cases:
            with self.subTest(typed=typed, answers=answers):
                question = {'type': 'fill_blank', 'answers': answers, 'chosen_text': typed}
                self.assertIs(is_correct(question), expected)

    def test_unusable_data_is_wrong(self):
        for question in (
            {'type': 'fill_blank'},
            {'type': 'fill_blank', 'answers': ['x']},
            {'type': 'fill_blank', 'answers': 'x', 'chosen_text': 'x'},
            {'type': 'fill_blank', 'answers': [None, 5], 'chosen_text': '5'},
            {'type': 'fill_blank', 'answers': ['x'], 'chosen_text': 5},
            {'type': 'true_false', 'choices': ['True', 'False'], 'answer_index': 0},
        ):
            with self.subTest(question=question):
                self.assertFalse(is_correct(question))


def make_docx(body):
    xml = (
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
        'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">'
        f'<w:body>{body}</w:body></w:document>'
    )
    file = io.BytesIO()
    with zipfile.ZipFile(file, 'w') as archive:
        archive.writestr('word/document.xml', xml)
    return file.getvalue()


def make_pdf(*pages):
    """A PDF with one line of text on each page"""
    objects = ['<< /Type /Catalog /Pages 2 0 R >>', '',
               '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
    kids = []
    for text in pages:
        stream = f'BT /F1 12 Tf 50 700 Td ({text}) Tj ET'
        objects.append(f'<< /Length {len(stream)} >>\nstream\n{stream}\nendstream')
        objects.append(
            '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] '
            f'/Resources << /Font << /F1 3 0 R >> >> /Contents {len(objects)} 0 R >>'
        )
        kids.append(f'{len(objects)} 0 R')
    objects[1] = f'<< /Type /Pages /Kids [{" ".join(kids)}] /Count {len(kids)} >>'

    pdf = '%PDF-1.4\n'
    offsets = []
    for number, content in enumerate(objects, 1):
        offsets.append(len(pdf))
        pdf += f'{number} 0 obj\n{content}\nendobj\n'
    xref = len(pdf)
    pdf += f'xref\n0 {len(objects) + 1}\n0000000000 65535 f \n'
    pdf += ''.join(f'{offset:010} 00000 n \n' for offset in offsets)
    pdf += f'trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF'
    return pdf.encode()


@patch('quiz.views.requests.post')
class GenerateQuizTests(TestCase):
    questions = [{'question': 'Q', 'choices': ['A', 'B'], 'answer_index': 0}]

    def setUp(self):
        # Keep the choices in order, so questions can be compared
        shuffle = patch('quiz.views.random.shuffle')
        self.shuffle = shuffle.start()
        self.addCleanup(shuffle.stop)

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

    def test_asks_for_and_returns_explanations(self, post):
        questions = [{**self.questions[0], 'explanation': 'Because A is right.'}]
        with patch.object(self, 'questions', questions):
            response, prompt = self.generate(post)
        self.assertIn('"explanation"', prompt)
        self.assertEqual(response.data['ai_generated_quiz'], questions)

    def test_shuffled_choices_keep_the_right_answer(self, post):
        self.shuffle.side_effect = lambda order: order.reverse()
        questions = [
            {'number': 1, 'question': 'Q', 'choices': ['A', 'B', 'C'], 'answer_index': 0},
            {'number': 2, 'question': 'No choices'},
        ]
        with patch.object(self, 'questions', questions):
            response, _ = self.generate(post)
        self.assertEqual(response.data['ai_generated_quiz'], [
            {'question': 'Q', 'choices': ['C', 'B', 'A'], 'answer_index': 2},
            {'question': 'No choices'},
        ])

    def test_keeps_complete_questions_when_cut_off(self, post):
        question = {**self.questions[0], 'explanation': 'Because A is right.'}
        cut_off = json.dumps([question, question])[:-60] + ' x^{2} and 2^{'
        post.return_value.json.return_value = {
            'choices': [{'message': {'content': cut_off}}]
        }
        response = APIClient().post(
            '/api/quiz/', {'topic': 'notes', 'questions_number': 1}, format='json')
        self.assertEqual(response.data['ai_generated_quiz'], [question])

    def ask_for(self, post, question_types, questions_number=5):
        """Returns the prompt sent to the AI"""
        post.return_value.json.return_value = {'choices': [{'message': {'content': '[]'}}]}
        APIClient().post('/api/quiz/', {
            'topic': 'cells', 'questions_number': questions_number,
            'question_types': question_types,
        }, format='json')
        return post.call_args.kwargs['json']['messages'][1]['content']

    def test_asks_for_the_chosen_types(self, post):
        everything = '2 multiple_choice, 2 true_false, 1 fill_blank, in a mixed order.'
        cases = [
            (None, '5 multiple_choice.'),
            ('', '5 multiple_choice.'),
            ('essay', '5 multiple_choice.'),
            ({'a': 1}, '5 multiple_choice.'),
            ('true_false', '5 true_false.'),
            ('fill_blank,multiple_choice,true_false', everything),
            (['multiple_choice', 'true_false', 'fill_blank'], everything),
        ]
        for value, expected in cases:
            with self.subTest(value=value):
                self.assertIn(f':\n{expected}\n', self.ask_for(post, value))
        prompt = self.ask_for(post, 'true_false')
        self.assertNotIn('answer_index', prompt)
        self.assertNotIn('fill_blank', prompt)

    def test_cleans_the_other_types(self, post):
        questions = [
            {'number': 1, 'type': 'true_false', 'question': 'S', 'answer': False},
            {'number': 2, 'type': 'true_false', 'question': 'S', 'answer': 'True'},
            {'number': 3, 'type': 'true_false', 'question': 'S', 'answer': 'maybe'},
            {'number': 4, 'type': 'fill_blank', 'question': 'In ___ .', 'answers': [' Accra ', '', 7]},
            {'number': 5, 'type': 'fill_blank', 'question': 'In ___ .', 'answers': []},
        ]
        with patch.object(self, 'questions', questions):
            response, _ = self.generate(post)
        choices = ['True', 'False']
        self.assertEqual(response.data['ai_generated_quiz'], [
            {'type': 'true_false', 'question': 'S', 'choices': choices, 'answer_index': 1},
            {'type': 'true_false', 'question': 'S', 'choices': choices, 'answer_index': 0},
            {'type': 'fill_blank', 'question': 'In _____ .', 'answers': ['Accra', '7']},
        ])

    def test_uses_file_text(self, post):
        text = 'Kente comes from Ghana \u2013 caf\u00e9'
        for encoding in ('utf-8', 'utf-8-sig', 'utf-16', 'cp1252'):
            with self.subTest(encoding=encoding):
                response, prompt = self.generate(post, text.encode(encoding))
                self.assertEqual(response.data['ai_generated_quiz'], self.questions)
                self.assertIn(f'<document>\n{text}\n</document>', prompt)

    def test_reads_pdf_and_docx(self, post):
        cases = [
            ('notes.pdf', make_pdf('Kente comes from Ghana')),
            ('NOTES.DOCX', make_docx('<w:p><w:r><w:t>Kente comes </w:t></w:r><w:r><w:t>from Ghana</w:t></w:r></w:p>')),
        ]
        for name, content in cases:
            with self.subTest(name=name):
                response, prompt = self.generate(post, content, name)
                self.assertEqual(response.status_code, 200)
                self.assertIsNone(response.data['notice'])
                self.assertIn('<document>\nKente comes from Ghana\n</document>', prompt)

    def test_docx_tables_and_text_boxes(self, post):
        cell = '<w:tc><w:p><w:r><w:t>{}</w:t></w:r></w:p></w:tc>'
        box = '<w:r><w:t>Box</w:t></w:r>'
        _, prompt = self.generate(post, make_docx(
            f'<w:tbl><w:tr>{cell.format("Capital")}{cell.format("Accra")}</w:tr></w:tbl><w:p/>'
            f'<w:p><mc:AlternateContent><mc:Choice>{box}</mc:Choice>'
            f'<mc:Fallback>{box}</mc:Fallback></mc:AlternateContent></w:p>'
        ), 'notes.docx')
        self.assertIn('<document>\nCapital\nAccra\nBox\n</document>', prompt)

    def test_long_files_use_the_first_characters(self, post):
        limit = 'a' * MAX_CHARACTERS
        paragraph = '<w:p><w:r><w:t>{}</w:t></w:r></w:p>'
        for name, exact, longer in [
            ('notes.txt', limit.encode(), (limit + 'b').encode()),
            ('notes.pdf', make_pdf(limit), make_pdf(limit, 'b')),
            ('notes.docx', make_docx(paragraph.format(limit)),
             make_docx(paragraph.format(limit) + paragraph.format('b'))),
        ]:
            with self.subTest(name=name):
                response, _ = self.generate(post, exact, name)
                self.assertIsNone(response.data['notice'])
                response, prompt = self.generate(post, longer, name)
                self.assertIn('first 12,000 characters', response.data['notice'])
                document = prompt.split('<document>\n')[1].split('\n</document>')[0]
                self.assertEqual(document.strip(), limit)

    def test_rejects_unusable_files(self, post):
        writer = PdfWriter(clone_from=io.BytesIO(make_pdf('secret')))
        writer.encrypt('password', algorithm='RC4-128')
        locked = io.BytesIO()
        writer.write(locked)
        cases = [
            ('notes.pptx', b'text', 'Only .txt, .pdf and .docx'),
            ('notes.txt', b'  \n', 'No text was found'),
            ('notes.pdf', make_pdf(''), 'No text was found'),
            ('notes.docx', make_docx('<w:p/>'), 'No text was found'),
            ('notes.txt', b'a' * (MAX_UPLOAD_BYTES + 1), 'too big'),
            ('notes.txt', b'PK\x03\x04\x00\x00', 'could not be read'),
            ('notes.pdf', b'not a pdf', 'could not be read'),
            ('notes.pdf', locked.getvalue(), 'password'),
            ('notes.docx', b'not a zip', 'could not be read'),
        ]
        for name, content, message in cases:
            with self.subTest(name=name, message=message):
                response, prompt = self.generate(post, content, name)
                self.assertEqual(response.status_code, 400)
                self.assertIn(message, response.data['error'])
                self.assertIsNone(prompt)
