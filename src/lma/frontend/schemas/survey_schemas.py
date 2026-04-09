from pydantic import BaseModel, Field
import typing as t


class TextWithModeSchema(BaseModel):
    text: str
    mode: int


class RequiredConfigPropsSchema(BaseModel):
    messageMode: t.Optional[int] = None


class HelpConfigPropsSchema(BaseModel):
    title: str
    titleMode: int
    body: str
    bodyMode: int


class SurveyConfigRequiredSchema(BaseModel):
    type: t.Literal["required"]
    props: RequiredConfigPropsSchema = Field(default_factory=RequiredConfigPropsSchema)


class SurveyConfigHelpSchema(BaseModel):
    type: t.Literal["help"]
    props: HelpConfigPropsSchema


class SurveyConfigConditionalDisplaySchema(BaseModel):
    type: t.Literal["conditional-display"]
    props: t.Dict[str, t.Any] = Field(default_factory=dict)


SurveyConfigSchema = t.Union[
    SurveyConfigRequiredSchema,
    SurveyConfigHelpSchema,
    SurveyConfigConditionalDisplaySchema,
]


class SurveyFieldBaseSchema(BaseModel):
    config: t.List[SurveyConfigSchema] = Field(default_factory=list)
    css_classes: t.Optional[str] = None


class SurveyInputTextFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["input-text"]
    name: t.Optional[str] = None
    label: t.Optional[TextWithModeSchema] = None


class SurveyInputNumberFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["input-number"]
    name: t.Optional[str] = None
    label: t.Optional[TextWithModeSchema] = None


class SurveyInputMoneyFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["input-money"]
    name: t.Optional[str] = None
    label: t.Optional[TextWithModeSchema] = None


class SurveyYesNoFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["yesno"]
    name: t.Optional[str] = None
    label: t.Optional[TextWithModeSchema] = None


class SurveySelectItemSchema(BaseModel):
    value: str
    label: TextWithModeSchema


class SurveySelectFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["select"]
    name: t.Optional[str] = None
    label: t.Optional[TextWithModeSchema] = None
    items: t.List[SurveySelectItemSchema] = Field(default_factory=list)
    customPairs: t.Optional[t.List[t.List[str]]] = Field(default_factory=list)


class SurveyRadioSelectorFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["radio-selector"]
    name: t.Optional[str] = None
    label: t.Optional[TextWithModeSchema] = None
    items: t.List[SurveySelectItemSchema] = Field(default_factory=list)
    customPairs: t.Optional[t.List[t.List[str]]] = Field(default_factory=list)


class SurveyTextFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["text"]
    text: t.Optional[TextWithModeSchema] = None


class SurveyTitleFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["title"]
    level: t.Optional[t.Literal["h1", "h2", "h3", "h4", "h5", "h6"]] = None
    text: t.Optional[TextWithModeSchema] = None
    customPairs: t.Optional[t.List[t.List[str]]] = Field(default_factory=list)


class SurveySeparatorFieldSchema(SurveyFieldBaseSchema):
    type: t.Literal["separator"]


SurveyFieldSchema = t.Union[
    SurveyInputTextFieldSchema,
    SurveyInputNumberFieldSchema,
    SurveyInputMoneyFieldSchema,
    SurveyYesNoFieldSchema,
    SurveySelectFieldSchema,
    SurveyRadioSelectorFieldSchema,
    SurveyTitleFieldSchema,
    SurveySeparatorFieldSchema,
    SurveyTextFieldSchema,
]


class SurveyPageSchema(BaseModel):
    name: str
    fields: t.List[SurveyFieldSchema] = Field(default_factory=list)
    type: str
    customPairs: t.Optional[t.List[t.List[str]]] = Field(default_factory=list)
    css_classes: t.Optional[str] = None


class FormSchema(BaseModel):
    pages: t.List[SurveyPageSchema] = Field(default_factory=list)
    i18nContext: t.List[str] = Field(default_factory=list)


class SurveyAppConfigSchema(BaseModel):
    form_backend_path: str = Field(default="")
    i18n_path: str = Field(default="")


class SurveyAppSchema(BaseModel):
    app: SurveyAppConfigSchema = Field(default_factory=SurveyAppConfigSchema)
    form: FormSchema = Field(default_factory=FormSchema)
