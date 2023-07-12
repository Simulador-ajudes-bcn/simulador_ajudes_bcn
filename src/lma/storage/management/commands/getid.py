from django.core.management.base import BaseCommand
from lesmevesajudes.core.idgenerator import decode_hashid


class Command(BaseCommand):
    requires_migrations_checks = False

    def add_arguments(self, parser):
        parser.add_argument("identifier", type=str)

    def handle(self, *args, **options):
        print(decode_hashid(options.get("identifier")))
