from django.core.management.base import BaseCommand
from storage import storage
from pydantic import BaseModel, root_validator
from datetime import date
import typing as t
import yaml
from simulations.schemas.schemas import InputFormSchema
from simulations.views.simulations import SimulationsView
from simulations import tax_benefit_system_data
from openfisca_web_api.handlers import calculate as openfisca_calculate
from simulations import tax_benefit_system
import itertools
import copy


class OpenfiscaTestSchema(BaseModel):
    name: str
    period: str
    absolute_error_margin: bool
    input: t.Dict[str, t.Any]

    @root_validator(pre=True)
    def set_period(cls, values):
        current_year = str(date.today().year)
        current_month = f"{date.today().month:02d}"
        values.update({"period": f"{current_year}-{current_month}"})
        return values


class Command(BaseCommand):
    def add_arguments(self, parser):
        parser.add_argument("hashid", help="")
        parser.add_argument("name", help="")
        parser.add_argument("--benefits", help="", default="")
        parser.add_argument("--absolute_error_margin", action="store_true")

    def remove_benefits(self, form_data):
        benefits = list(tax_benefit_system_data["benefits"].keys())
        form_data["persones"] = {
            identifier: {k: v for k, v in persona.items() if k not in benefits}
            for identifier, persona in form_data["persones"].items()
        }
        form_data["unitats_de_convivencia"]["unitat_de_convivencia"] = {
            identifier: value
            for identifier, value in form_data["unitats_de_convivencia"][
                "unitat_de_convivencia"
            ].items()
            if identifier not in benefits
        }
        return form_data

    def get_result(self, input_data, limit_benefits):
        benefits = list(tax_benefit_system_data["benefits"].keys())
        accepted_benefits = limit_benefits or benefits
        result = openfisca_calculate(tax_benefit_system, input_data)
        persona_given_benefits = [
            {k: v for k, v in persona.items() if k in benefits}
            for persona in result["persones"].values()
        ]
        all_persona_benefits = set(
            itertools.chain.from_iterable(
                (list(benefit.keys()) for benefit in persona_given_benefits)
            )
        )
        persona_result = {
            benefit: [
                list(given[benefit].values())[0] for given in persona_given_benefits
            ]
            for benefit in all_persona_benefits
            if benefit in accepted_benefits
        }

        uc_given_benefits = [
            {k: v for k, v in unitat_de_convivencia.items() if k in benefits}
            for unitat_de_convivencia in result["unitats_de_convivencia"].values()
        ]
        all_uc_benefits = set(
            itertools.chain.from_iterable(
                (list(benefit.keys()) for benefit in uc_given_benefits)
            )
        )
        uc_result = {
            benefit: [list(given[benefit].values())[0] for given in uc_given_benefits]
            for benefit in all_uc_benefits
            if benefit in accepted_benefits
        }

        result = {**persona_result, **uc_result}
        return result

    def handle(self, *args, **options):
        hashid = options.get("hashid")
        limit = [
            l.upper().strip().replace("-", "_")
            for l in options.get("benefits").split(",")
        ]
        limit = [l for l in limit if l]
        simulation = storage.recover(hashid)
        form_data = InputFormSchema.parse_obj(simulation.simulation)
        input_data = SimulationsView.parse_form(form_data)
        input_data_without_benefits = self.remove_benefits(copy.deepcopy(input_data))
        test = OpenfiscaTestSchema(
            name=options.get("name"),
            input=input_data_without_benefits,
            absolute_error_margin=options["absolute_error_margin"],
        )
        values = test.dict(exclude_unset=True)
        values.update(dict(output=self.get_result(input_data, limit)))
        test = yaml.dump([values], Dumper=yaml.Dumper, sort_keys=False)
        print(test)
