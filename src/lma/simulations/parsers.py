RELACIONS_NO_FAMILIARS = ["cap", "altres"]
FORMA_PART_DE_FAMILIA = ["parella", "infant_acollit", "fill"]  # TODO: fillastre?
NO_CUSTODIA = ["ningu_mes", "no_conviu"]
SUSTENTADORS = ["parella", "gendre", "cunyat", "pare", "avi"]
ASCENDENTS = ["pare", "avi"]
DESCENDENTS = ["infant_acollit", "fill"]
EDAT_FILL_EN_FAMILIA = 26


def unfiltered_keys_in_custodia_data(custodia_data):
    # All keys from those being "custodiats" and from those that "custodien"
    return [
        person
        for child, custodia in custodia_data["custodies"].items()
        for person in [child, custodia["primer"], custodia["segon"]]
    ]


def ids_persones_from_custodia_data(custodia_data):
    people = unfiltered_keys_in_custodia_data(custodia_data)
    people = [person for person in people if person not in NO_CUSTODIA]
    return list(set(people))


def parse_familia(custodia_data, persones, all_people_id_in_custodies_data):
    all_current_ids = unfiltered_keys_in_custodia_data(custodia_data)
    tipus_custodia = "compartida" if "no_conviu" in all_current_ids else "total"
    id_persones_in_custodia = ids_persones_from_custodia_data(custodia_data)
    id_persones_in_familia = [id_persona for id_persona in id_persones_in_custodia]
    is_familia_principal = any(
        [
            persones[persona_id].get("is_the_person_in_front_of_the_computer", False)
            for persona_id in id_persones_in_familia
        ]
    ) or custodia_data.get("is_familia_principal", False)
    if is_familia_principal:
        id_persones_in_familia += [
            persona_id
            for persona_id in persones.keys()
            if persona_id not in all_people_id_in_custodies_data
        ]
    tipus_monoparental = (
        "general" if custodia_data.get("te_carnet_monoparental", False) else "nop"
    )
    id_custodiants = [
        persona_id
        for persona_id in id_persones_in_custodia
        if persones[persona_id]["edat"] > 25
        and (
            persones[persona_id].get("is_the_person_in_front_of_the_computer", False)
            or persones[persona_id]["relacio_parentiu"] in SUSTENTADORS
        )
    ]
    get_custodiants = lambda x: [
        v for v in custodia_data["custodies"][x].values() if v not in NO_CUSTODIA
    ]
    # Els menors són aquells que tenen custodies (llista de custodiants amb algun valor).
    id_menors = [
        custodiat
        for custodiat in custodia_data["custodies"].keys()
        if get_custodiants(custodiat)
    ]
    is_valid_sustentador = lambda x: (
        x.get("is_the_person_in_front_of_the_computer", False) and x["edat"] > 25
    ) or (
        not x.get("is_the_person_in_front_of_the_computer", False)
        and x["relacio_parentiu"] in SUSTENTADORS
    )
    id_sustentadors = [
        persona_id
        for persona_id in id_persones_in_familia
        if persona_id not in id_custodiants
        and is_valid_sustentador(persones[persona_id])
    ]
    current_family_found = id_custodiants + id_sustentadors + id_menors
    altres_familiars = [
        persona_id
        for persona_id in id_persones_in_familia
        if persona_id not in current_family_found
        and persones[persona_id].get("relacio_parentiu", "") in FORMA_PART_DE_FAMILIA
    ]
    current_family_found += altres_familiars
    altres_persones = [
        persona_id
        for persona_id in id_persones_in_familia
        if persona_id not in current_family_found
    ]

    family = dict(
        sustentadors_i_custodia=id_custodiants,
        sustentadors=id_sustentadors,
        menors=id_menors,
        tipus_familia_monoparental=tipus_monoparental,
        altres_familiars=altres_familiars,
        altres_persones=altres_persones,
    )
    if family["sustentadors_i_custodia"]:
        family["tipus_custodia"] = tipus_custodia
    return family


def parse_origens(form_input):
    ascendents = []
    descendents = []
    parelles = []
    altres = []
    fent_simulacio = None
    persones = form_input["persones"].items()

    for identifier, persona in persones:
        if persona.get("is_the_person_in_front_of_the_computer", False):
            fent_simulacio = identifier
            continue
        relacio = persona.get("relacio_parentiu", None)
        if relacio == "parella":
            parelles = [identifier]
        elif relacio in ASCENDENTS:
            ascendents.append(identifier)
        elif relacio in DESCENDENTS:
            descendents.append(identifier)
        else:
            altres.append(identifier)

    if parelles:
        parelles.append(fent_simulacio)
    elif descendents:
        ascendents.append(fent_simulacio)
    elif ascendents:
        descendents.append(fent_simulacio)
    else:
        altres.append(fent_simulacio)
    form_input["origens"] = {
        "origen": dict(
            ascendents=ascendents,
            parelles=parelles,
            descendents=descendents,
            altres=altres,
        )
    }
    return form_input


def parse_persones(form_input):
    residence_data = form_input["residencia"]
    ids_familia_nombrosa = [
        persona_id
        for familia in form_input["families"]
        if familia.get("te_carnet_familia_numerosa", False)
        for persona_id in ids_persones_from_custodia_data(familia)
    ]
    for persona_id, persona in form_input["persones"].items():
        persona["te_carnet_familia_nombrosa"] = persona_id in ids_familia_nombrosa
        persona["titular_contracte_de_lloguer"] = (
            residence_data.get("titular_contracte_de_lloguer_id", "") == persona_id
        )
        persona["titular_hipoteca"] = (
            residence_data.get("titular_hipoteca_id", "") == persona_id
        )
        persona["treballa_per_compte_propi"] = (
            persona.get("situacio_laboral", "") == "treball_compte_propi"
        )
        persona["es_divorciada_de_familia_reagrupada"] = persona.get(
            "es_una_persona_divorciada", False
        ) and persona.get("membre_de_familia_reagrupada", False)
        persona["ha_esgotat_prestacio_de_desocupacio"] = not persona.get(
            "gaudeix_de_prestacio_contributiva_o_subsidi_desocupacio", False
        )
        if persona["titular_hipoteca"]:
            persona["temps_empadronat_habitatge_actual"] = residence_data.get(
                "titular_hipoteca_temps_empadronat", 0
            )
        if persona["titular_contracte_de_lloguer"]:
            persona["temps_empadronat_habitatge_actual"] = residence_data.get(
                "titular_contracte_lloguer_temps_empadronat", 0
            )
    return form_input


def parse_unitat_de_convivencia(form_input):
    residence_data = form_input.pop("residencia")
    residence_data["persones_que_conviuen"] = [
        persona for persona in form_input.get("persones", {}).keys()
    ]
    form_input["unitats_de_convivencia"] = {"unitat_de_convivencia": residence_data}
    return form_input


def parse_families(form_input):
    def familia_principal_fins_a_segon_grau(persones):
        # Those family members from the family of the person doing the simulation
        # "relacio_parentiu" is not in persona.keys when this is the person in front of the computer
        return dict(
            familiars=[
                persona["id"]
                for persona in persones
                if "relacio_parentiu" not in persona.keys()
                or persona["relacio_parentiu"] not in RELACIONS_NO_FAMILIARS
            ],
            no_familiars=[
                persona["id"]
                for persona in persones
                if persona.get("relacio_parentiu", "") in RELACIONS_NO_FAMILIARS
                # If it is not there, then is the person doing the simulation
            ],
        )

    def is_familia_rai(x):
        # Here only comes main family members
        # Being member of main family, is when they are not "fills" or, if they are "fills", being
        # less than 26 or "amb_discapacitat"
        # TODO: What about infant_acollit? fillastre?
        assert (
            "relacio_parentiu" not in x.keys()
            or x["relacio_parentiu"] in FORMA_PART_DE_FAMILIA + SUSTENTADORS
        )
        return (
            x.get("relacio_parentiu", "") != "fill"
            or x["edat"] < 26
            or x["te_algun_grau_de_discapacitat_reconegut"]
        )

    all_custodies_data = form_input.pop("families")
    familia_principal = familia_principal_fins_a_segon_grau(
        form_input["persones"].values()
    )
    membres_familia_principal = familia_principal["familiars"]

    form_input["families_fins_a_segon_grau"] = dict(
        familia_fins_a_segon_grau=familia_principal
    )
    form_input["families_rai"] = dict(
        familia_rai=dict(
            familiars=[
                id_persona
                for id_persona, persona in form_input["persones"].items()
                if id_persona in membres_familia_principal and is_familia_rai(persona)
            ]
        )
    )
    form_input["families_nombroses"] = {
        f"familia_nombrosa_{idx}": dict(
            familiars=[
                persona_id for persona_id in ids_persones_from_custodia_data(familia)
            ]
        )
        for idx, familia in enumerate(all_custodies_data)
        if familia.get("te_carnet_familia_numerosa", False)
    }
    all_people_id_in_custodies_data = list(
        set(
            [
                persona_id
                for familia in all_custodies_data
                for persona_id in ids_persones_from_custodia_data(familia)
            ]
        )
    )
    if not all_custodies_data:
        all_custodies_data += [{"custodies": {}, "is_familia_principal": True}]
    form_input["families"] = {
        f"familia_{idx}": parse_familia(
            custodia_data, form_input["persones"], all_people_id_in_custodies_data
        )
        for idx, custodia_data in enumerate(all_custodies_data)
    }

    return form_input


def parse(form_input):
    form_input = parse_persones(form_input)
    form_input = parse_unitat_de_convivencia(form_input)
    form_input = parse_families(form_input)
    form_input = parse_origens(form_input)
    return form_input
