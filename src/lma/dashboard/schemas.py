from pydantic import BaseModel, Field
import typing as t
from datetime import date


o_int: t.Type = t.Optional[int]


class Stats(BaseModel):
    count: o_int = Field(default=0)
    has_benefits_count: o_int = Field(default=0)
    without_benefits_count: o_int = Field(default=0)
    benefits: t.Optional[t.Dict[str, int]] = Field(default_factory=dict)


class BenefitLabel(BaseModel):
    code: str
    name: str


class DailyStatsSchema(Stats):
    day: date


class MonthlyStatsSchema(Stats):
    month: int
    year: int


class YearlyStatsSchema(Stats):
    year: int


class PublicStatsSchema(BaseModel):
    year: int
    count: o_int = Field(default=0)
    has_benefits_count: o_int = Field(default=0)
    without_benefits_count: o_int = Field(default=0)


class PublicBenefitSchema(BaseModel):
    title: str
    code: str


class PublicStatsResponse(BaseModel):
    stats: t.List[PublicStatsSchema]
    total: int
    benefits: int
    benefits_list: t.List[PublicBenefitSchema] = Field(default_factory=list)


period_stats_list = t.Union[
    t.List[DailyStatsSchema], t.List[MonthlyStatsSchema], t.List[YearlyStatsSchema]
]


class StatsResponse(BaseModel):
    stats: period_stats_list
    labels: t.List[BenefitLabel]
