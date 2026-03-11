from django.core.management.base import BaseCommand
from django.apps import apps
from lesmevesajudes.router import LmaSchemaRouter
from tabulate import tabulate


class Command(BaseCommand):
    def handle(self, *args, **options):
        router = LmaSchemaRouter()

        print(
            tabulate(
                [
                    (
                        f"{app_config.name}.{model._meta.model_name}",
                        model._meta.app_label,
                        router.db_for_read(model),
                        router.db_for_write(model),
                    )
                    for app_config in apps.get_app_configs()
                    for model in app_config.get_models()
                ],
                headers=["Model", "app_label", "db_read", "db_write"],
            )
        )
