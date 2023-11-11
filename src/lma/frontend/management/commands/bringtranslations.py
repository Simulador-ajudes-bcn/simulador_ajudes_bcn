from django.core.management.base import BaseCommand
from frontend.models import Translations
from pathlib import Path
import json


class Command(BaseCommand):
    def add_arguments(self, parser):
        parser.add_argument("language", help="")
        parser.add_argument("file", help="")

    def handle(self, *args, **options):
        lang = options["language"]
        path = Path(options["file"])
        with path.open() as f:
            translations = json.loads(f.read())
            for k, v in translations.items():
                Translations.objects.update_or_create(
                    identifier=k, defaults={f"text_{lang}": v}
                )
