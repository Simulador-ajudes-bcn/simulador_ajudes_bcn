from django.core.management.base import BaseCommand
from storage.models import Simulations
from django.core.paginator import Paginator
from django.conf import settings
from pathlib import Path
from django.db import transaction
import yaml


class Command(BaseCommand):
    def handle(self, *args, **options):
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

        content = {"simulations_for_rename": simulations_for_rename}
        t_content = yaml.dump(content, Dumper=yaml.Dumper)
        with open("/tmp/foundoldbenefits.txt", "w") as f:
            f.write(t_content)
