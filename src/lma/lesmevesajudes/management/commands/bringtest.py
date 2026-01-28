import os
from django.core.management.base import BaseCommand
import requests
from urllib.parse import urljoin
from simulations.models import Benefit
from pathlib import Path
import json


class Command(BaseCommand):
    requires_migrations_checks = False
    help = "python manage.py bringtest x6GQPmEdym TA_05_00"

    """
    TEST_JSON_PATH={base path}/openfisca_barcelona/tests/json
    LMA_API={base url}/api
    """

    def add_arguments(self, parser):
        parser.add_argument("simulation")
        parser.add_argument("benefit")
        parser.add_argument("--yes", action="store_true", required=False)

    def handle(self, *args, **options):
        base_url = os.environ.get("LMA_API")
        if not base_url:
            self.stderr.write(
                self.style.ERROR("Defineix una variable d'entorn LMA_API")
            )
            return

        benefit = Benefit.objects.filter(code=options["benefit"]).first()
        if not benefit:
            self.stderr.write(
                self.style.ERROR(f'El codi d\'ajuda "{options["benefit"]}" no existeix')
            )
            return

        json_folder = os.environ.get("TEST_JSON_PATH")
        if not json_folder:
            self.stderr.write(
                self.style.ERROR("Defineix una variable d'entorn TEST_JSON_PATH")
            )
            return

        url = urljoin(
            base_url, f"/lesmevesajudes/simulations/{options['simulation']}?full=1"
        )
        response = requests.get(url)

        if response.status_code != 200:
            self.stderr.write(
                self.style.ERROR(
                    f'La simulació "{options["simulation"]}" no s\'ha pogut recuperar'
                )
            )
            return

        simulation = response.json()
        n_people = len(simulation["form"]["persones"])
        people = [
            f"{persona['nom']} ({persona['edat']})"
            for persona in simulation["form"]["persones"].values()
        ]
        self.stdout.write(f"[{n_people}]: {', '.join(people)}")
        given = [
            current["target"]
            for current in simulation["benefits"]
            if current["code"] == benefit.code
        ]
        self.stdout.write(benefit.title)
        self.stdout.write(f"Ajuda atorgada a {len(given)} persones: {', '.join(given)}")

        if not options["yes"]:
            confirm = input("L'importem? (s/n): ")
            if confirm.lower() != "s":
                self.stdout.write(self.style.WARNING("Operació cancelada."))
                return

        path = Path(json_folder) / f"{benefit.code}"
        path.mkdir(parents=True, exist_ok=True)
        test = dict(form=simulation["form"], given=given)
        test_file = path / f"{options['simulation']}.json"

        with test_file.open("w") as file:
            file.write(json.dumps(test))

        self.stdout.write(str(test_file))
        self.stdout.write("ok!")
        return
