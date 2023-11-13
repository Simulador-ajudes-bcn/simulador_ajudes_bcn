from django.core.management.base import BaseCommand
from simulations import tax_benefit_system_data
from storage.models import Simulations
from django.core.paginator import Paginator


class Command(BaseCommand):
    def handle(self, *args, **options):
        known_codes = [code for code in tax_benefit_system_data["benefits"]]
        queryset = Simulations.objects.order_by("created_at")
        pages = Paginator(queryset.all(), 500)
        found_benefits = []
        for page in pages:
            for simulation in page.object_list:
                result = simulation and simulation.result
                if not result:
                    continue
                results = list(result.get("persones", {}).values()) + list(
                    result.get("unitats_de_convivencia", {}).values()
                )
                found_benefits += [
                    key
                    for result in results
                    for key in result.keys()
                    if key.upper() == key and key not in found_benefits + known_codes
                ]
        print(found_benefits)
