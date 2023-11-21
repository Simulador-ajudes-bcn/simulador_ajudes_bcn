import typing as t
from pydantic import create_model, root_validator, Field, Extra, BaseConfig
from datetime import datetime, date
import simulations


class CreatorConfig(BaseConfig):
    extra = Extra.forbid


class DefaultConfig(BaseConfig):
    pass


class OpenfiscaSimulationSchemaCreator:
    variable_types = {
        "Int": int,
        "Float": float,
        "Boolean": bool,
        "String": str,
        "Date": date,
    }  # "This is a equivalence between native types and OpenFisca types
    config_class = CreatorConfig

    def __init__(self, model_name):
        self.model_name = model_name

    def get_role_fields(self, entity_name):
        entity = simulations.tax_benefit_system_data["entities"][entity_name]
        return (
            {
                role["plural"]: (t.Optional[t.List[str]], None)
                for role in entity["roles"].values()
            }
            if "roles" in entity.keys()
            else dict()
        )

    def get_variable_type(self, variable):
        return (
            t.Optional[
                t.Dict[str, t.Optional[self.variable_types[variable["valueType"]]]]
            ],
            None,
        )

    def get_field_for_variable(self, variable):
        return variable["id"], self.get_variable_type(variable)

    def get_entity_variables(self, entity_name):
        return [
            variable
            for variable in simulations.tax_benefit_system_data[
                "input_variables"
            ].values()
            if variable["entity"] == entity_name
        ]

    def get_fields(self, entity_name):
        fields = {
            **self.get_role_fields(entity_name),
            **dict(
                self.get_field_for_variable(variable)
                for variable in self.get_entity_variables(entity_name)
            ),
        }
        benefit_type = (t.Optional[t.Dict[str, t.Any]], None)
        entity_benefits = simulations.entity_benefits(entity_name)
        benefit_fields = {benefit: benefit_type for benefit in entity_benefits}
        return dict(
            **fields,
            **benefit_fields,
            benefit_fields=(
                list[str],
                Field(default=list(benefit_fields.keys()), const=True),
            ),
        )

    def get_validators(self, entity_name, created_fields=None):
        def set_values_to_openfisca(cls, values):
            current_year = str(datetime.now().date().year)
            current_month = f"{datetime.now().date().month:02d}"
            previous_year = str(datetime.now().date().year - 1)

            roles_values = {
                name: value
                for name, value in values.items()
                if name in roles_fields_names
            }
            monthly_parsed_values = {
                name: {f"{current_year}-{current_month}": value}
                for name, value in values.items()
                if name in monthly_fields
            }
            yearly_parsed_values = {
                name: {previous_year: value}
                for name, value in values.items()
                if name in yearly_fields
            }
            with open("/tmp/aqyu", "a") as f:
                f.write(repr(yearly_parsed_values.keys()))
            benefits_values = {
                name: {f"{current_year}-{current_month}": None}
                for name in benefits_fields_names
            }

            return dict(
                **roles_values,
                **monthly_parsed_values,
                **yearly_parsed_values,
                **benefits_values,
            )

        roles_fields_names = [
            field for field in self.get_role_fields(entity_name).keys()
        ]
        benefits_fields_names = simulations.entity_benefits(entity_name)
        entity_variables = simulations.entity_variables(entity_name)
        monthly_fields = [
            name
            for name, variable in entity_variables.items()
            if variable["definitionPeriod"] == "MONTH"
        ]
        yearly_fields = [
            name
            for name, variable in entity_variables.items()
            if variable["definitionPeriod"] == "YEAR"
        ]

        return dict(
            set_value_to_openfisca=root_validator(pre=True, allow_reuse=True)(
                set_values_to_openfisca
            )
        )

    def create_entity_field_schema(self, entity_name):
        entity = simulations.tax_benefit_system_data["entities"][entity_name]
        fields = self.get_fields(entity_name)
        validators = self.get_validators(entity_name, fields)
        schema = create_model(
            entity_name.capitalize(),
            **fields,
            entity_name=(str, Field(default=entity_name, const=True)),
            __validators__=validators,
            __config__=self.config_class,
        )
        return entity["plural"], (t.Optional[t.Dict[str, schema]], None)

    def add_extra_methods(self, model):
        pass

    def create(self):
        entity_schemas = [
            self.create_entity_field_schema(name)
            for name in simulations.tax_benefit_system_data["entities"].keys()
        ]
        simulation_fields = {
            field_name: schema for field_name, schema in entity_schemas
        }

        model = create_model(
            self.model_name,
            **simulation_fields,
            __config__=self.config_class,
        )
        self.add_extra_methods(model)
        return model


class OpenfiscaResultSchemaCreator(OpenfiscaSimulationSchemaCreator):
    config_class = DefaultConfig

    def add_extra_methods(self, model):
        """
        Adds the "get_given_benefits" method to the model. This allows to obtain a readable dict of
        which benefits were assigned to which entity. Dictionary keys are entity instances and their
        values are another dicts which available entity benefits as keys and bool values getting
        True if they were given or False if not.
        """

        def get_given_benefits(_self):
            entity_fields = [
                getattr(_self, entity["plural"])
                for entity in simulations.tax_benefit_system_data["entities"].values()
            ]
            entity_instances = [
                (uid, entity_instance)
                for field in entity_fields
                if field is not None
                for uid, entity_instance in field.items()
            ]
            given_benefits = {
                target: {
                    benefit_field: bool(
                        list(getattr(instance, benefit_field).values())[0]
                    )
                    for benefit_field in instance.benefit_fields
                    if hasattr(instance, benefit_field)
                    and getattr(instance, benefit_field) is not None
                }
                for target, instance in entity_instances
            }
            return given_benefits

        model.get_given_benefits = get_given_benefits

    def get_validators(self, entity_name, created_fields=None):
        return dict()
