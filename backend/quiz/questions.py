"""
The kinds of questions a quiz can have, and how they are marked.

multiple_choice  choices, answer_index    -> chosen_answer (an index)
true_false       the same, with the choices True and False
fill_blank       answers (all accepted)   -> chosen_text (what the user typed)

Questions without a type are multiple choice: quizzes stored before there were
types don't have one.
"""
import re
import unicodedata

MULTIPLE_CHOICE = 'multiple_choice'
TRUE_FALSE = 'true_false'
FILL_BLANK = 'fill_blank'
QUESTION_TYPES = (MULTIPLE_CHOICE, TRUE_FALSE, FILL_BLANK)

BLANK = '_____'


def normalize_answer(text):
    """
    Typed answers match whatever their capitals, accents, spacing, hyphens,
    final punctuation or leading article. Spelling has to be right: many wrong
    answers are one letter away from the right one (adduction, abduction).

    The apps do the same to show the result: web/src/lib/questions.ts and
    mobile/scripts/questions.ts. Change all three together.
    """
    text = unicodedata.normalize('NFKD', text).lower()
    text = re.sub(r'[\u0300-\u036f]', '', text)  # accents
    text = re.sub(r"['\u2018\u2019]", '', text)
    text = re.sub(r'[\u2010-\u2015\u2212]', '-', text)  # other dashes and minus signs
    text = re.sub(r'(?<=[0-9]),(?=[0-9]{3})', '', text)  # 1,000
    # Maths: b² - 4ac, b^2-4ac
    text = text.replace('^', '').replace('\u2044', '/')
    text = re.sub(r'\s*([-+*/=])\s*', r'\1', text)
    text = re.sub(r'(?<=[a-z])-(?=[a-z])', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    text = re.sub(r'[ .,;:!?]+$', '', text)
    return re.sub(r'^(the|an|a) (?=.)', '', text)


def is_correct(question):
    """Whether a finished question was answered correctly. The data comes from the user."""
    if question.get('type') == FILL_BLANK:
        typed, answers = question.get('chosen_text'), question.get('answers')
        if not isinstance(typed, str) or not isinstance(answers, list):
            return False
        typed = normalize_answer(typed)
        return bool(typed) and any(
            isinstance(answer, str) and normalize_answer(answer) == typed for answer in answers
        )
    answer = question.get('answer_index')
    return answer is not None and answer == question.get('chosen_answer')


def clean_true_false(question):
    """Turn the AI's {"answer": true} into two choices. None when there is no answer."""
    answer = question.pop('answer', None)
    if isinstance(answer, str):
        answer = {'true': True, 'false': False}.get(answer.strip().lower())
    if not isinstance(answer, bool):
        return None
    question['type'] = TRUE_FALSE
    question['choices'] = ['True', 'False']
    question['answer_index'] = 0 if answer else 1
    return question


def clean_fill_blank(question):
    """None when no usable answer is left, as nobody could get the question right."""
    answers = question.get('answers')
    if not isinstance(answers, list):
        return None
    answers = [str(a).strip() for a in answers if isinstance(a, (str, int, float))]
    answers = [a for a in answers if normalize_answer(a)]
    if not answers or not isinstance(question.get('question'), str):
        return None
    question['type'] = FILL_BLANK
    question['answers'] = answers
    question['question'] = re.sub(r'_{2,}', BLANK, question['question'])
    return question


# What the AI is asked for: an example of each type, and its rules.
PROMPTS = {
    MULTIPLE_CHOICE: (
        """  {
    "number": 1,
    "type": "multiple_choice",
    "question": "Question text here?",
    "explanation": "Why the correct answer is right",
    "choices": ["A", "B", "C", "D"],
    "answer_index": 0
  }""",
        """For multiple_choice: work out the correct answer in the explanation first, then write choices
that include exactly that answer, and set answer_index to its position (starting at 0). Exactly
one choice may be correct: if an equation has several solutions, ask for a specific one or for
all of them. Do not use choices such as "All of the above".""",
    ),
    TRUE_FALSE: (
        """  {
    "number": 1,
    "type": "true_false",
    "question": "A statement that is clearly true or clearly false.",
    "explanation": "Why the statement is true or false",
    "answer": false
  }""",
        """For true_false: write a statement, not a question. It must be clearly true or clearly false,
never a matter of opinion. Make about half of the statements false, using mistakes students
really make.""",
    ),
    FILL_BLANK: (
        """  {
    "number": 1,
    "type": "fill_blank",
    "question": "A sentence with _____ in place of the missing word.",
    "explanation": "Why the answer is right",
    "answers": ["main answer", "another accepted answer"]
  }""",
        """For fill_blank: write one sentence with exactly one blank, written as _____. Ask for a
key term, name or number that students are expected to know: one to three words, easy to type on
a phone, with no symbols. Before you finish each one, think of what else a well-prepared student
might type there. If that would also be right, add detail to the sentence until only your answer
fits (engulfing "material" could be endocytosis or phagocytosis; engulfing "whole bacteria" is
phagocytosis), or put it in answers too. In answers, list the main answer first, then every
other form that is also right: synonyms, abbreviations, British and American spelling, singular
and plural, and numbers as both digits and words. Do not give the answer away in the sentence.""",
    ),
}


def describe_types(types, total):
    """The part of the prompt about question types: how many of each, examples and rules."""
    each, extra = divmod(total, len(types))
    counts = [(kind, each + (i < extra)) for i, kind in enumerate(types)]
    counts = [(kind, count) for kind, count in counts if count]
    examples = ',\n'.join(PROMPTS[kind][0] for kind, _ in counts)
    rules = '\n\n'.join(PROMPTS[kind][1] for kind, _ in counts)
    amounts = ', '.join(f'{count} {kind}' for kind, count in counts)
    mixed = ', in a mixed order' if len(counts) > 1 else ''
    return amounts + mixed, examples, rules
