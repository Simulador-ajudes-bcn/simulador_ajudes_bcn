from pydantic import BaseModel
import typing as t


class WealthValueSchema(BaseModel):
    id: int
    label: str


class WealthValuesSchema(BaseModel):
    values: t.List[WealthValueSchema]


class SurveyListSchema(BaseModel):
    name: str
    version: int
    pinned: bool
