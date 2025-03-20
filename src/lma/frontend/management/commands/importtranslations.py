from django.core.management.base import BaseCommand
from frontend.models import Translations
from simulations.models import Benefit
from pathlib import Path
import csv


class Command(BaseCommand):
    help = """To import language values from a file and set them into already existent records.
EXAMPLE: python manage.py importtranslations en /home/alfred/Desktop/questions_simulator.csv translations"""

    def add_arguments(self, parser):
        parser.add_argument("language", help="")
        parser.add_argument("file", help="")
        parser.add_argument(
            "translationtype",
            choices=["benefits", "translations"],
            help="Description of your argument here",
        )
        parser.add_argument("--add", help="Add if not exists", action="store_true")

    def import_benefits(self, values, lang):
        for value in values:
            code, field, text = value["CODE"], value["FIELD"], value["TEXT"]
            if not code or not field or not text:
                continue
            try:
                benefit = Benefit.objects.get(code=code)
                setattr(benefit, f"{field}_{lang}", text)
                benefit.save()
                self.stdout.write(self.style.SUCCESS(f"Updated benefit: {benefit}"))
            except Benefit.DoesNotExist:
                self.stdout.write(self.style.ERROR(f"Benefit not found: {code}"))

    def import_translations(self, values, lang, **options):
        for value in values:
            code, text = value["CODE"], value["TEXT"]
            if not code or not text:
                continue
            try:
                created, translation = (
                    (
                        options.get("add")
                        and Translations.objects.get_or_create(identifier=code)
                    )
                    or False,
                    Translations.objects.get(identifier=code),
                )
                setattr(translation, f"text_{lang}", text)
                translation.save()
                if created:
                    self.stdout.write(
                        self.style.SUCCESS(f"Created translation: {code}")
                    )
                else:
                    self.stdout.write(
                        self.style.SUCCESS(f"Updated translation: {code}")
                    )
            except Translations.DoesNotExist:
                self.stdout.write(self.style.ERROR(f"Translation not found: {code}"))

    def handle(self, *args, **options):
        lang = options["language"]
        path = Path(options["file"])
        transtype = options["translationtype"]
        with path.open() as csvfile:
            reader = csv.DictReader(csvfile, delimiter=";", quoting=csv.QUOTE_MINIMAL)
            values = [row for row in reader]
            if transtype == "benefits":
                self.import_benefits(values, lang)
            else:
                self.import_translations(values, lang, **options)
