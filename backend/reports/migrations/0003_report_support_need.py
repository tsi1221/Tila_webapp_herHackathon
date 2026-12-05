from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("reports", "0002_report_case_report_reviewed_at_report_reviewed_by")]

    operations = [
        migrations.AddField(
            model_name="report",
            name="support_need",
            field=models.CharField(blank=True, max_length=40),
        ),
    ]
