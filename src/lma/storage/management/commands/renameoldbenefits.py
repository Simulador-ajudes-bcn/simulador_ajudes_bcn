from django.core.management.base import BaseCommand
from storage.models import Simulations
from django.core.paginator import Paginator
from django.conf import settings
from pathlib import Path
from django.db import transaction
import yaml


class Command(BaseCommand):
    def handle(self, *args, **options):
        def rename_benefit_names(dict_values):
            for benefit_key in old_benefits:
                value = dict_values.pop(benefit_key, None)
                if not value:
                    continue
                new_key = old_benefits_dict[benefit_key]
                dict_values[new_key] = value
            return dict_values

        resources_path = Path(
            settings.BASE_DIR, "../resources/", "old_benefits_dict.yaml"
        )
        old_benefits_dict = yaml.load(open(str(resources_path)), Loader=yaml.Loader)[
            "old_benefits"
        ]
        old_benefits = old_benefits_dict.keys()

        # Lets find those simulations that require being renamed
        queryset = Simulations.objects.order_by("created_at")
        pages = Paginator(queryset.all(), 300)
        simulations_for_rename = []
        for idx, page in enumerate(pages):
            print(f"Paginated benefits analysis: {idx}/{pages.num_pages}")
            for simulation in page.object_list:
                result = simulation and simulation.result
                if not result:
                    continue
                results = list(result.get("persones", {}).values()) + list(
                    result.get("unitats_de_convivencia", {}).values()
                )
                found_benefits = [
                    key
                    for result in results
                    for key in result.keys()
                    if key in old_benefits
                ]
                if found_benefits:
                    simulations_for_rename.append(simulation.pk)

        current_position = 0
        total = len(simulations_for_rename)
        while current_position < total:
            last_in_block = current_position + 300
            block = simulations_for_rename[current_position:last_in_block]
            print(f"Updating [{current_position}-{last_in_block}]/{total}")

            with transaction.atomic():
                for simulation_pk in block:
                    simulation = Simulations.objects.get(pk=simulation_pk)
                    result = simulation.result

                    persones = list(result.get("persones", {}).items())
                    for key, values in persones:
                        result["persones"][key] = rename_benefit_names(values)

                    unitats_convivencia = list(
                        result.get("unitats_de_convivencia", {}).items()
                    )
                    for key, values in unitats_convivencia:
                        result["unitats_de_convivencia"][key] = rename_benefit_names(
                            values
                        )

                    simulation.result = result
                    simulation.save()

            current_position = last_in_block
