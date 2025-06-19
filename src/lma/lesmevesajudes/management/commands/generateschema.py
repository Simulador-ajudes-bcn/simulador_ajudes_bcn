from importlib.metadata import version
from django.core.management.base import BaseCommand
from openapi_schema_pydantic import OpenAPI
from openapi_schema_pydantic.util import (
    PydanticSchema,
    construct_open_api_with_schema_class,
)
from simulations.schemas import schemas
from simulations.schemas import error_responses as error_schemas
from dashboard.schemas import PublicStatsResponseSchema
from pathlib import Path
from frontend.schemas import WealthValuesSchema


class Command(BaseCommand):
    requires_migrations_checks = False

    def construct_base_open_api(self, **kwargs) -> OpenAPI:
        return OpenAPI.parse_obj(
            {
                "info": {
                    "title": "Les meves ajudes",
                    "description": "Simulation creator for benefits.",
                    "version": kwargs.get("api_version") or version("lesmevesajudes"),
                    "contact": dict(email="info@jamgo.coop"),
                    "license": dict(
                        name="AGPL", url="https://www.gnu.org/licenses/agpl-3.0"
                    ),
                },
                "paths": {
                    "/lesmevesajudes/calculate": {
                        "post": {
                            "requestBody": {
                                "content": {
                                    "application/json": {
                                        "schema": PydanticSchema(
                                            schema_class=schemas.SimulationRequestSchema
                                        )
                                    }
                                }
                            },
                            "responses": {
                                "200": {
                                    "description": "Simulation",
                                    "content": {
                                        "application/json": {
                                            "schema": PydanticSchema(
                                                schema_class=schemas.SimulationResponseSchema
                                            )
                                        }
                                    },
                                },
                                "400": {
                                    "description": "Parse or validation error",
                                    "content": {
                                        "application/json": {
                                            "schema": PydanticSchema(
                                                schema_class=error_schemas.ErrorResponseSchema
                                            )
                                        }
                                    },
                                },
                            },
                        }
                    },
                    "/lesmevesajudes/simulations/{id}": {
                        "get": {
                            "parameters": [
                                {
                                    "in": "path",
                                    "name": "id",
                                    "required": True,
                                    "schema": {"type": "string", "minimum": 1},
                                    "description": "The simulation ID",
                                }
                            ],
                            "responses": {
                                "200": {
                                    "description": "Simulation",
                                    "content": {
                                        "application/json": {
                                            "schema": PydanticSchema(
                                                schema_class=schemas.SimulationResponseSchema
                                            )
                                        }
                                    },
                                },
                                "404": {"description": "Not found"},
                            },
                        }
                    },
                    "/lesmevesajudes/report/{lang}/{id}": {
                        "get": {
                            "parameters": [
                                {
                                    "in": "path",
                                    "name": "lang",
                                    "required": True,
                                    "schema": {"type": "string", "minimum": 1},
                                    "description": "Report language",
                                },
                                {
                                    "in": "path",
                                    "name": "id",
                                    "required": True,
                                    "schema": {"type": "string", "minimum": 1},
                                    "description": "The simulation ID",
                                },
                            ],
                            "responses": {
                                "200": {
                                    "description": "",
                                    "content": {
                                        "application/pdf": {
                                            "schema": {
                                                "type": "string",
                                                "format": "binary",
                                            }
                                        },
                                        "headers": {
                                            "Content-Disposition": {
                                                "schema": {
                                                    "type": "string",
                                                    "description": "",
                                                }
                                            }
                                        },
                                    },
                                }
                            },
                        }
                    },
                    "/frontend/{ns}/{lang}": {
                        "get": {
                            "parameters": [
                                {
                                    "in": "path",
                                    "name": "lang",
                                    "required": True,
                                    "schema": {"type": "string", "minimum": 1},
                                    "description": "Report language",
                                },
                                {
                                    "in": "path",
                                    "name": "ns",
                                    "required": True,
                                    "schema": {"type": "string", "minimum": 1},
                                    "description": "The simulation ID",
                                },
                            ],
                            "responses": {
                                "200": {
                                    "description": "Simulation",
                                    "content": {
                                        "application/json": {
                                            "schema": {
                                                "$ref": "#/components/schemas/Translations"
                                            }
                                        }
                                    },
                                }
                            },
                        }
                    },
                    "/frontend/wealth/{lang}/{np}": {
                        "get": {
                            "parameters": [
                                {
                                    "in": "path",
                                    "name": "lang",
                                    "required": True,
                                    "schema": {"type": "string", "minimum": 1},
                                    "description": "Label language",
                                },
                                {
                                    "in": "path",
                                    "name": "np",
                                    "required": True,
                                    "schema": {"type": "string", "minimum": 1},
                                    "description": "Number of persons",
                                },
                            ],
                            "responses": {
                                "200": {
                                    "description": "Wealth values",
                                    "content": {
                                        "application/json": {
                                            "schema": PydanticSchema(
                                                schema_class=WealthValuesSchema
                                            )
                                        }
                                    },
                                }
                            },
                        }
                    },
                    "/stats": {
                        "get": {
                            "responses": {
                                "200": {
                                    "description": "Stats",
                                    "content": {
                                        "application/json": {
                                            "schema": PydanticSchema(
                                                schema_class=PublicStatsResponseSchema
                                            )
                                        }
                                    },
                                },
                                "404": {"description": "Not found"},
                            },
                        },
                    },
                },
                "components": {
                    "schemas": {
                        "Translations": {
                            "type": "object",
                            "additionalProperties": {
                                "$ref": "#/components/schemas/Translation"
                            },
                        },
                        "Translation": {
                            "type": "object",
                            "properties": {
                                "code": {"type": "string"},
                                "text": {"type": "string"},
                            },
                        },
                    }
                },
            }
        )

    def add_arguments(self, parser):
        parser.add_argument("--output", help="", required=False)
        parser.add_argument("--api-version", required=False)

    def handle(self, *args, **options):
        open_api = self.construct_base_open_api(**options)
        open_api.openapi = "3.0.0"
        # This last line is a patch for being able to use api-spec-converter and obtaining the v2
        open_api = construct_open_api_with_schema_class(open_api)
        if options["output"] is not None:
            with Path(options["output"]).open("w") as f:
                f.write(open_api.json(by_alias=True, exclude_none=True, indent=2))
        else:
            print(open_api.json(by_alias=True, exclude_none=True, indent=2))
