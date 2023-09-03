from django.apps import AppConfig
from openfisca_core.scripts import build_tax_benefit_system
from openfisca_web_api.loader import build_data


class SimulationsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "simulations"
    verbose_name = "Backend"

    def ready(self):
        import simulations
        from .schemas.initialization import initialize_schemas

        tax_benefit_system = build_tax_benefit_system("openfisca_barcelona", None, None)
        data = build_data(tax_benefit_system)
        data["input_variables"] = {
            variable: definition
            for variable, definition in data["variables"].items()
            if simulations.is_input_variable(definition)
        }
        data["benefits"] = {
            variable: definition
            for variable, definition in data["variables"].items()
            if simulations.is_benefit(definition)
        }
        data["formulas"] = {
            variable: simulations.get_formulas(definition)
            for variable, definition in data["variables"].items()
            if not simulations.is_input_variable(definition)
        }
        simulations.tax_benefit_system = tax_benefit_system
        simulations.tax_benefit_system_data = data

        initialize_schemas()
