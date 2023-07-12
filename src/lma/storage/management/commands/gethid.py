from django.core.management.base import BaseCommand
from lesmevesajudes.core.idgenerator import encode_hashid


class Command(BaseCommand):
    requires_migrations_checks = False

    def add_arguments(self, parser):
        parser.add_argument("identifier", type=int)

    def handle(self, *args, **options):
        print(encode_hashid(options.get("identifier")))
