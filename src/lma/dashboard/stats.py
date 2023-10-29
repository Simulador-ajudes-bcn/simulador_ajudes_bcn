from .schemas import Stats
import functools
from django.core.paginator import Paginator


def accumulate_benefits(value1, value2):
    from simulations import tax_benefit_system_data

    return {
        benefit: value1.get(benefit, 0) + value2.get(benefit, 0)
        for benefit in tax_benefit_system_data["benefits"]
    }


def get_given_benefits(simulation):
    from simulations import tax_benefit_system_data

    result = simulation and simulation.result
    if not result:
        return {benefit: 0 for benefit in tax_benefit_system_data["benefits"]}
    results = list(simulation.result.get("persones", {}).values()) + list(
        simulation.result.get("unitats_de_convivencia", {}).values()
    )
    clean_results = [
        {
            benefit: len(list(v for v in result.get(benefit, {}).values() if v))
            for benefit in tax_benefit_system_data["benefits"]
        }
        for result in results
    ]
    total_results = functools.reduce(accumulate_benefits, clean_results, dict())
    return total_results


def simulation_to_stats(simulation):
    simulation_benefits = get_given_benefits(simulation)
    has_benefits = any(simulation_benefits.values())
    has_benefits_count, without_benefits_count = (1, 0) if has_benefits else (0, 1)
    return Stats(
        count=1,
        has_benefits_count=has_benefits_count,
        without_benefits_count=without_benefits_count,
        benefits=simulation_benefits,
    )


def append_stats(stats1, stats2):
    total_benefits = accumulate_benefits(stats1.benefits, stats2.benefits)
    return Stats(
        count=stats1.count + stats2.count,
        has_benefits_count=stats1.has_benefits_count + stats2.has_benefits_count,
        without_benefits_count=stats1.without_benefits_count
        + stats2.without_benefits_count,
        benefits=total_benefits,
    )


def find_stats(queryset, get_key, get_stats):
    stats = {}
    pages = Paginator(queryset.all(), 100)

    for idx, page in enumerate(pages):
        for instance in page.object_list:
            key = get_key(instance)
            current_stats = stats.get(key, Stats())
            updated_stats = append_stats(current_stats, get_stats(instance))
            stats[key] = updated_stats
        print(f"Paginated stats: {idx}/{pages.num_pages}")
    return stats


def find_daily_stats(simulations_queryset):
    def get_date(simulation):
        return simulation.created_at.date()

    def get_stats(simulation):
        return simulation_to_stats(simulation)

    return find_stats(simulations_queryset, get_date, get_stats)


def find_monthly_stats(daily_stats_queryset):
    def get_month(stats):
        return (
            stats.day.month,
            stats.day.year,
        )

    def get_stats(stats):
        return stats.stats

    return find_stats(daily_stats_queryset, get_month, get_stats)


def find_yearly_stats(monthly_stats_queryset):
    def get_year(stats):
        return stats.year

    def get_stats(stats):
        return stats.stats

    return find_stats(monthly_stats_queryset, get_year, get_stats)
