from pydantic import BaseModel, Field
import typing as t


ErrorDict = t.Dict[str, t.Any]
ValidationErrors = t.List[ErrorDict]


class ErrorResponseSchema(BaseModel):
    errors: t.Union[str, ValidationErrors, None] = Field(default=None)
    simulation: t.Optional[str] = Field(default=None)
