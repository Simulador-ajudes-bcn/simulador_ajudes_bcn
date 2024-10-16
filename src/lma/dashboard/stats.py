from .schemas import Stats
import functools
from django.core.paginator import Paginator

"""
Functions for stats calculations
"""


def accumulate_benefits(value1, value2):
    """
    Sums the given benefits disaggregated by each one
    """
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
    """
    Converts a simulation to stats data
    """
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
    """
    Given two stats data instances it combines them into one.
    """
    total_benefits = accumulate_benefits(stats1.benefits, stats2.benefits)
    return Stats(
        count=stats1.count + stats2.count,
        has_benefits_count=stats1.has_benefits_count + stats2.has_benefits_count,
        without_benefits_count=stats1.without_benefits_count
                               + stats2.without_benefits_count,
        benefits=total_benefits,
    )


"""
-------------------------------------------------------------------------------
`find_stats` function goes in steps through all the given stats records. These 
records can be yearly, monthly, or daily. The size of these steps is the page 
size set on the same function. find_stats will group all the given stats on a 
dictionary. The key for that dictionary is a date for daily stats, a month for 
monthly stats, a year for yearly stats. Using this key can decide which data 
must join (using the append_stats). It receives three parameters:
- queryset: which is the queryset that will use for calculations.
- get_key: is the function that given an instance will obtain the key to group 
stats.
- get_stats: is the function that given an object it obtain its stats. It will 
return a group of stats instances.
So...
For daily stats it receives a simulations queryset. The key to group stats is 
the simulations date. And the get_stats is the function that converts a 
simulation into stats data.
For monthly stats the queryset to work with is a daily stats list. So it does 
not need to calculate all the stats data which already exist on those stats. The 
key to group them is the month of the daily stats date. The get_stats is 
straightforward, just the stats data of an stats model.
Yearly stats are similar to monthly as they will take the monthly stats already
calculated as the queryset, the key is the year, and the get_stats keeps being 
the stats data of an stats model.
-------------------------------------------------------------------------------
"""


def find_stats(queryset, get_key, get_stats):
    stats = {}
    pages = Paginator(queryset.all(), 500)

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
