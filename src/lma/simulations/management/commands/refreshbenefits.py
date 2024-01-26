from django.core.management.base import BaseCommand
from simulations import tax_benefit_system_data
from simulations.models import Benefit


class Command(BaseCommand):
    help = "Search for new benefits in OpenFisca and add them to the DB."

    def handle(self, *args, **options):
        for benefit in tax_benefit_system_data["benefits"]:
            _, created = Benefit.objects.get_or_create(code=benefit)
            if created:
                print(f"New benefit found: {benefit}")
