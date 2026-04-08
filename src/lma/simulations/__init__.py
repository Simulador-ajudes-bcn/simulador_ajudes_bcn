tax_benefit_system = None
tax_benefit_system_data = None


def is_benefit(definition):
    from pathlib import Path

    _id = definition["id"]
    benefit_name = _id.replace("_", "-")
    source = definition["source"]
    source_path = Path(source[: source.rfind("#")])
    file_name = Path(source_path).stem
    is_in_benefits_folder = "/benefits/" in definition["source"]
    return file_name == benefit_name and is_in_benefits_folder


def is_input_variable(definition):
    return "formulas" not in definition.keys()


def get_formulas(definition):
    return list(definition["formulas"].keys())


def entity_benefits(entity_name):
    return [
        benefit["id"]
        for benefit in tax_benefit_system_data["benefits"].values()
        if benefit["entity"] == entity_name
    ]


def entity_variables(entity_name):
    return {
        name: variable
        for name, variable in tax_benefit_system_data["variables"].items()
        if variable["entity"] == entity_name
    }


def get_tax_benefit_system_data():
    return tax_benefit_system_data
