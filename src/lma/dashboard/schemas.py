from pydantic import BaseModel, Field, validator, root_validator
import typing as t
from datetime import date


o_int: t.Type = t.Optional[int]
o_stats_dict = t.Optional[t.Dict[str, int]]


class Stats(BaseModel):
    count: o_int = Field(default=0)
    has_benefits_count: o_int = Field(default=0)
    without_benefits_count: o_int = Field(default=0)
    benefits: o_stats_dict = Field(default_factory=dict)
    professional_count: o_int = Field(default=0)
    pdf_generations: o_int = Field(default=0)
    simulations_recovered: o_int = Field(default=0)
    people_count: o_stats_dict = Field(default_factory=dict)
    ages: o_stats_dict = Field(default_factory=dict)
    genders: o_stats_dict = Field(default_factory=dict)
    documentation: o_stats_dict = Field(default_factory=dict)
    municipality: o_stats_dict = Field(default_factory=dict)
    employment_situation: o_stats_dict = Field(default_factory=dict)
    income: o_stats_dict = Field(default_factory=dict)
    average_income: o_int = Field(default=0)
    living_type: o_stats_dict = Field(default_factory=dict)
    family_type: o_stats_dict = Field(default_factory=dict)
    disability_family_count: o_int = Field(default=0)
    dependency_family_count: o_int = Field(default=0)


class BenefitLabel(BaseModel):
    code: str
    name: t.Optional[str] = Field(default=None)
    enabled: bool = Field(default=True)
    categories: t.Optional[t.List[str]] = Field(default_factory=list)
    organisation: t.Optional[str] = Field(default="")


class DailyStatsSchema(Stats):
    day: date


class MonthlyStatsSchema(Stats):
    month: int
    year: int


class YearlyStatsSchema(Stats):
    year: int


class PublicStatsSchema(BaseModel):
    """
    Specific stats schema for data available to the public.
    """

    year: int
    count: o_int = Field(default=0)
    has_benefits_count: o_int = Field(default=0)
    without_benefits_count: o_int = Field(default=0)


class PublicBenefitSchema(BaseModel):
    """
    Schema for benefits data available to the public.
    """

    title: t.Optional[str] = Field(default="")
    code: str


class PublicStatsResponse(BaseModel):
    """
    Stats data schema available to the public. This is the response body.
    """

    stats: t.List[PublicStatsSchema]
    total: int
    benefits: int
    benefits_list: t.List[PublicBenefitSchema] = Field(default_factory=list)


period_stats_list = t.Union[
    t.List[DailyStatsSchema], t.List[MonthlyStatsSchema], t.List[YearlyStatsSchema]
]


class StatsResponse(BaseModel):
    """
    Stats schema for data available to the public.
    """

    stats: period_stats_list
    labels: t.List[BenefitLabel]
    totals: Stats
