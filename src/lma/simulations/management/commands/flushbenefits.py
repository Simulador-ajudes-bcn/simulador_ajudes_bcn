from django.core.management.base import BaseCommand
from simulations.models import Benefit


class Command(BaseCommand):
    def handle(self, *args, **options):
        Benefit.objects.all().delete()
