from django.core.management.base import BaseCommand
from frontend.models import Translations


class Command(BaseCommand):
    def handle(self, *args, **options):
        Translations.objects.all().delete()
