from pydantic import BaseModel, Field
import typing as t


class SurveyConfigInfoSchema(BaseModel):
    type: t.Literal["help"]


SurveyConfigSchema = t.Union[SurveyConfigInfoSchema]


class SurveyFieldBaseSchema(BaseModel):
    config: t.List[SurveyConfigSchema] = Field(default_factory=list)
    css_classes: t.Optional[str]


class SurveyInputTextFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["input-text"]
    name: t.Optional[str]


class SurveyInputNumberFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["input-number"]
    name: t.Optional[str]


class SurveyTextFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["text"]


class SurveyTitleFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["title"]
    level: t.Optional[t.Literal["h1", "h2", "h3", "h4", "h5", "h6"]]


class SurveySeparatorFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["separator"]


SurveyFieldSchema = t.Union[
    SurveyInputTextFieldSchema,
    SurveyInputNumberFieldSchema,
    SurveyTitleFieldSchema,
    SurveySeparatorFieldSchema,
    SurveyTextFieldSchema,
]


class SurveyPageSchema(BaseModel):
    fields: t.List[SurveyFieldSchema] = Field(default_factory=list)
    name: str
    type: str
    css_classes: t.Optional[str]


class FormSchema(BaseModel):
    pages: t.List[SurveyPageSchema] = Field(default_factory=list)


class SurveyAppConfigSchema(BaseModel):
    form_backend_path: str = Field(default="")
    i18n_path: str = Field(default="")


class SurveyAppSchema(BaseModel):
    app: SurveyAppConfigSchema = Field(default_factory=SurveyConfigSchema)
    form: FormSchema = Field(default_factory=FormSchema)
