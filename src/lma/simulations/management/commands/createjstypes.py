from django.core.management.base import BaseCommand
from simulations.schemas.schemas import (
    PersonaSchema,
    FamiliaSchema,
    ResidenciaSchema,
    SimulationRequestSchema,
    InputFormSchema,
    CustodiaSchema,
)
from pydantic import BaseModel
from django.template.loader import render_to_string
from enum import Enum
import typing as t


class Command(BaseCommand):
    d_schema_type_name = {
        PersonaSchema: "Persona",
        CustodiaSchema: "Custodia",
        FamiliaSchema: "Familia",
        ResidenciaSchema: "Residencia",
        InputFormSchema: "SimulationForm",
        SimulationRequestSchema: "SimulationRequest",
    }

    d_types = {str: "string", int: "number", bool: "boolean"}

    def schema_repr(self, type_name, schema):
        def str_type_name(_type, annotation):
            if annotation in [
                t.Dict[str, schema] for schema in self.d_schema_type_name.keys()
            ]:
                return f"Map<string, {self.d_schema_type_name[_type]}>"
            if annotation in [
                t.List[schema] for schema in self.d_schema_type_name.keys()
            ]:
                return f"List<{self.d_schema_type_name[_type]}>"
            elif issubclass(_type, BaseModel):
                return self.d_schema_type_name.get(_type)
            elif issubclass(_type, Enum):
                return "string"
            elif _type == str:
                return "string"
            elif _type == int:
                return "number"
            elif _type == bool:
                return "boolean"
            else:
                raise Exception("Field type unknown representation")

        return dict(
            type_name=type_name,
            fields=[
                dict(name=field.name, type=str_type_name(field.type_, field.annotation))
                for field in schema.__fields__.values()
            ],
        )

    def handle(self, *args, **options):
        schemas = [
            self.schema_repr(self.d_schema_type_name[schema], schema)
            for schema in self.d_schema_type_name.keys()
        ]
        print(
            render_to_string("simulations/js/types.txt", context=dict(schemas=schemas))
        )
