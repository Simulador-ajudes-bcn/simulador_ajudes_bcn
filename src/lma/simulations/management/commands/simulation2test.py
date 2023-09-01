from django.core.management.base import BaseCommand
from storage import storage
from simulations.schemas.schemas import OpenfiscaTestSchema
import yaml


class Command(BaseCommand):
    def add_arguments(self, parser):
        parser.add_argument("hashid", help="")
        parser.add_argument("output_var", help="")
        parser.add_argument("output_val", help="")
        parser.add_argument("name", help="")
        parser.add_argument("--absolute_error_margin", action="store_true")

    def handle(self, *args, **options):
        hashid = options.get("hashid")
        simulation = storage.recover(hashid)
        test = OpenfiscaTestSchema(
            name=options.get("name"),
            input=simulation.simulation,
            output={options["output_var"]: eval(options["output_val"])},
            absolute_error_margin=options["absolute_error_margin"],
        )
        print(
            yaml.dump(
                [test.dict(exclude_unset=True)], Dumper=yaml.Dumper, sort_keys=False
            )
        )
