from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("case", "0002_action_plans")]
    operations = [
        migrations.AddField(model_name="case", name="next_follow_up", field=models.DateField(blank=True, null=True)),
        migrations.AddField(model_name="case", name="delay_reason", field=models.CharField(blank=True, max_length=500)),
        migrations.AddField(model_name="case", name="notes", field=models.JSONField(blank=True, default=list)),
    ]
