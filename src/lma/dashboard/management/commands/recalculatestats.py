from django.core.management.base import BaseCommand
from dashboard.recalculate import recalculate_stats


class Command(BaseCommand):
    def handle(self, *args, **options):
        recalculate_stats()
