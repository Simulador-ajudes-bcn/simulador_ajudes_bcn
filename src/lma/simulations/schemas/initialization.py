from . import schemas
from . import creators


def initialize_schemas():
    schemas.OpenfiscaInputDataSchema = creators.OpenfiscaSimulationSchemaCreator(
        "OpenfiscaResultSchema"
    ).create()
    schemas.OpenfiscaResultSchema = creators.OpenfiscaResultSchemaCreator(
        "OpenfiscaResultSchema"
    ).create()
