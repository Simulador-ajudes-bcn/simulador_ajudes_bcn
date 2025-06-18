import json
import os
import pytest
import django


"""
Executa tests sobre el métode SimulationsView.do_simulation que és el que fa un parsing de les dades entrants i ho envia 
al OpenFisca. Amb això aconseguim fer un test de tot el procés de càlcul des de l'arribada d'una simulació fins a la 
seva execució.

* Per executar els tests desde consola farem: pytest tests/test_json.py
* Si volem executar un test concret podem possar un filtre (case insensitive): pytest tests/test_json.py -k 2eav
* Els filtres van per nom de test, per exemple aquest executaria un concret: -k 2EAVWrgdzK-GG_270_00
* Altre filtre més avançat és: -k 'ezd8 or bvgn', que farà match amb aquells texts que continguin ezd9 o bvgn en el seu
  nom.
* Altre exemple: -k '(ezd8 or bvgn) and rg_02'. El mateix que abans, però a més de contenir ezd9 o bvgn en el seu nom, 
  aquest també ha de contenir rg_02.

[!] Recorda assignar correctament les variables d'entorn abans d'executar els tests. Si no, hauran errors d'accessos a 
la base de dades i demés dades requerides.
[!] Si els vols executar des de PyCharm pots executar directament aquest script amb botó dret. Però hauràs d'assignar 
les variables.

Els tests es poden aconseguir de la base de dades amb la utilitat del projecte Django: bringtest
"""


django.setup()


def find_json_test_cases(base_dir):
    tests_dir = os.path.abspath(base_dir)
    test_cases_from_files = []

    for root, _, files in os.walk(tests_dir):
        tests_files = [
            (
                f"{filename[:-5]}-{os.path.basename(root)}",
                os.path.join(root, filename),
                os.path.basename(root),
            )
            for filename in files
            if filename.endswith(".json")
        ]
        tests = [
            (
                filename,
                json.load(open(filepath)),
                code,
            )
            for filename, filepath, code in tests_files
        ]
        if tests:
            test_cases_from_files.extend(tests)

    return test_cases_from_files


test_cases = find_json_test_cases(
    os.path.join(os.path.dirname(__file__), "../openfisca_barcelona/tests/json")
)


@pytest.mark.parametrize(
    "test_name,test_data,code", test_cases, ids=[tc[0] for tc in test_cases]
)
def test_json_cases(test_name, test_data, code):
    from simulations.schemas.schemas import SimulationRequestSchema
    from simulations.views import SimulationsView

    form = test_data["form"]
    result = SimulationsView.do_simulation(
        request_data=SimulationRequestSchema(form=form)
    )
    persones = result["persones"]
    assigned = {
        persona_id: bool(list(persona.get(code, {"": False}).values())[0])
        for persona_id, persona in persones.items()
    }
    assigned["unitat_de_convivencia"] = bool(
        list(
            result["unitats_de_convivencia"]["unitat_de_convivencia"]
            .get(code, {"": False})
            .values()
        )[0]
    )
    all_assigned = sum([1 for value in assigned.values() if value])

    assert all_assigned == len(test_data["given"]), (
        f"S'havia d'atorgar a {len(test_data['given'])} persones, s'otorga a {all_assigned}"
    )
    print()
    rebuda = False
    for person_id in test_data["given"]:
        assert assigned[person_id], f"{person_id} no reb l'ajuda {code}"
        print(f"{person_id} reb l'ajuda {code}")
        rebuda = True
    if not rebuda:
        print(f"{code} no l'ha rebut cap persona")
