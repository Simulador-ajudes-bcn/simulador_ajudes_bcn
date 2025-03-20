from .schemas import StatsSchema
import functools
from django.core.paginator import Paginator
from collections import Counter, defaultdict
from enum import Enum
import statistics
from datetime import datetime


"""
Functions for stats calculations
"""


class FamilyTypes(Enum):
    monoparental = "monoparental"
    nombrosa = "nombrosa"
    monoparental_nombrosa = "monoparental i nombrosa"
    adults = "adults"
    familia = "familia"


def accumulate_benefits(value1, value2):
    """
    Sums the given benefits disaggregated by each one
    """
    from simulations import tax_benefit_system_data

    return {
        benefit: value1.get(benefit, 0) + value2.get(benefit, 0)
        for benefit in tax_benefit_system_data["benefits"]
    }


def accumulate_dict_values(dict1, dict2):
    keys = set(list(dict1.keys()) + list(dict2.keys()))
    return {key: dict1.get(key, 0) + dict2.get(key, 0) for key in keys}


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


def get_ranges_dict(elements, key, range_value):
    """
    Given a list of dict elements, a key for that dict, and the range length. It
    finds a new dict where the keys are those ranges and values is the total sum
    """

    def get_dict_key(value):
        end_value = (int(value / range_value) + 1) * range_value
        ini_value = end_value - range_value
        return f"{ini_value}-{end_value}"

    numeric_values = [element.get(key) for element in elements]
    values = [get_dict_key(int(value or 0)) for value in numeric_values]
    counter = Counter(values)
    return dict(counter)


def get_counter_dict(elements, key):
    """
    Returns a dict with keys and sum of elements with the same indicated key
    """
    values = [element.get(key) for element in elements if element.get(key) is not None]
    counter = Counter(values)
    return dict(counter)


def get_family_type(simulation):
    """
    Given a simulation it returns the family type
    """
    families = simulation.simulation.get("families", [])
    people = simulation.simulation.get("persones").values()
    is_monoparental = any(f.get("te_carnet_monoparental", False) for f in families)
    is_nombrosa = any(f.get("te_carnet_monoparental", False) for f in families)
    is_only_adults = all([int(p["edat"]) >= 18 for p in people])

    if is_monoparental and is_nombrosa:
        return FamilyTypes.monoparental_nombrosa
    if is_monoparental:
        return FamilyTypes.monoparental
    if is_nombrosa:
        return FamilyTypes.nombrosa
    if is_only_adults:
        return FamilyTypes.adults
    return FamilyTypes.familia


def exists_any(elements, key, check_function):
    """
    Given a list of dict elements, a key for that dict, and a check function. It returns
    True if there is any of those elements that accomplish the check function.
    """
    for element in elements:
        value = element.get(key)
        if value is None:
            continue
        if check_function(value):
            return True
    return False


def simulation_to_stats(simulation):
    """
    Converts a simulation to stats data
    """
    simulation_benefits = get_given_benefits(simulation)
    has_benefits = any(simulation_benefits.values())
    has_benefits_count, without_benefits_count = (1, 0) if has_benefits else (0, 1)

    if simulation.simulation.get("residencia") is None:
        # This is old version
        return StatsSchema(
            count=1,
            has_benefits_count=has_benefits_count,
            without_benefits_count=without_benefits_count,
            benefits=simulation_benefits,
        )
    people = simulation.simulation["persones"].values()
    living = (
        simulation.simulation.get("residencia")
        or list(simulation.simulation.get("unitats_de_convivencia").values())[0]
    )
    income_list = [
        float(p.get("ingressos_bruts"))
        for p in people
        if p.get("ingressos_bruts") is not None
    ]
    disability = 1 if exists_any(people, "grau_discapacitat", lambda x: x > 0) else 0
    dependency = 1 if exists_any(people, "grau_dependencia", lambda x: x > 0) else 0
    attached_data = simulation.attached_data or {}
    professional = 1 if attached_data.get("is_professional", False) else 0

    return StatsSchema(
        count=1,
        has_benefits_count=has_benefits_count,
        without_benefits_count=without_benefits_count,
        benefits=simulation_benefits,
        professionals_count=professional,
        people_count={str(len(people)): 1},
        ages=get_ranges_dict(people, "edat", 10),
        genders=get_counter_dict(people, "sexe"),
        documentation=get_counter_dict(people, "tipus_document_identitat"),
        municipality=get_counter_dict(people, "municipi_empadronament"),
        employment_situation=get_counter_dict(people, "situacio_laboral"),
        income=get_ranges_dict(people, "ingressos_bruts", 5000),
        average_income=statistics.mean(income_list) if income_list else 0,
        living_type={living["relacio_habitatge"]: 1},
        family_type={get_family_type(simulation).value: 1},
        disability_family_count=disability,
        dependency_family_count=dependency,
    )


def append_stats(stats1, stats2):
    """
    Given two stats data instances it combines them into one.
    """
    total_benefits = accumulate_benefits(stats1.benefits, stats2.benefits)
    return StatsSchema(
        count=stats1.count + stats2.count,
        has_benefits_count=stats1.has_benefits_count + stats2.has_benefits_count,
        without_benefits_count=stats1.without_benefits_count
        + stats2.without_benefits_count,
        benefits=total_benefits,
        professional_count=stats1.professional_count + stats2.professional_count,
        pdf_generations=stats1.pdf_generations + stats2.pdf_generations,
        simulations_recovered=stats1.simulations_recovered
        + stats2.simulations_recovered,
        people_count=accumulate_dict_values(stats1.people_count, stats2.people_count),
        ages=accumulate_dict_values(stats1.ages, stats2.ages),
        genders=accumulate_dict_values(stats1.genders, stats2.genders),
        documentation=accumulate_dict_values(
            stats1.documentation, stats2.documentation
        ),
        municipality=accumulate_dict_values(stats1.municipality, stats2.municipality),
        employment_situation=accumulate_dict_values(
            stats1.employment_situation, stats2.employment_situation
        ),
        income=accumulate_dict_values(stats1.income, stats2.income),
        average_income=statistics.mean(
            [stats1.average_income] + [stats2.average_income]
        ),
        living_type=accumulate_dict_values(stats1.living_type, stats2.living_type),
        family_type=accumulate_dict_values(stats1.family_type, stats2.family_type),
        disability_family_count=stats1.disability_family_count
        + stats2.disability_family_count,
        dependency_family_count=stats1.dependency_family_count
        + stats2.dependency_family_count,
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


def get_action_stats(actions):
    action_stats_day = [
        (
            action.to_stats(),
            action.created_at.date(),
        )
        for action in actions
    ]
    stats = defaultdict(StatsSchema)
    for instance, key in action_stats_day:
        stats[key] = append_stats(stats[key], instance)
    return stats


def find_stats(queryset, get_key, get_stats, initial_stats=None):
    stats = initial_stats or defaultdict(StatsSchema)
    pages = Paginator(queryset.all(), 500)

    for idx, page in enumerate(pages):
        for instance in page.object_list:
            key = get_key(instance)
            stats[key] = append_stats(stats[key], get_stats(instance))
        print(f"{datetime.now().isoformat()} Paginated stats: {idx}/{pages.num_pages}")
    return stats


def find_daily_stats(simulations_queryset, initial_stats=None):
    def get_date(simulation):
        return simulation.created_at.date()

    def get_stats(simulation):
        return simulation_to_stats(simulation)

    return find_stats(
        simulations_queryset, get_date, get_stats, initial_stats=initial_stats
    )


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
