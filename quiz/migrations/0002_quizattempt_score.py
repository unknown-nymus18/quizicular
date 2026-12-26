from django.db import migrations, models


def fill_scores(apps, schema_editor):
    """Give attempts stored before this field existed their score out of 10"""
    QuizAttempt = apps.get_model('quiz', 'QuizAttempt')
    for attempt in QuizAttempt.objects.filter(total_questions__gt=0).only(
        'id', 'correct_answers', 'total_questions'
    ):
        attempt.score = attempt.correct_answers * 10 // attempt.total_questions
        attempt.save(update_fields=['score'])


class Migration(migrations.Migration):

    dependencies = [
        ('quiz', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='quizattempt',
            name='score',
            field=models.PositiveSmallIntegerField(default=0),
        ),
        migrations.RunPython(fill_scores, migrations.RunPython.noop),
    ]
