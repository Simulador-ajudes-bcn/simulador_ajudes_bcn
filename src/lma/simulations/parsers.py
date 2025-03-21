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
        if person is not None
    ]


def ids_persones_from_custodia_data(custodia_data):
    people = unfiltered_keys_in_custodia_data(custodia_data)
    people = [person for person in people if person not in NO_CUSTODIA]
    return list(set(people))


def parse_familia(custodia_data, persones, all_people_id_in_custodies_data):
    tipus_custodia = custodia_data.get("custodia_type")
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
        and x.get("relacio_parentiu") in SUSTENTADORS
    )
    id_sustentadors = [
        persona_id
        for persona_id in id_persones_in_familia
        if persona_id not in id_custodiants
        and persona_id not in id_menors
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
        persona["titular_habitatge"] = (
            residence_data.get("titular_habitatge_id", "") == persona_id
        )
        persona["titular_contracte_de_llum"] = (
            residence_data.get("titular_contracte_de_llum", "") == persona_id
        )
        persona["titular_contracte_daigua"] = (
            residence_data.get("titular_contracte_daigua", "") == persona_id
        )
        persona["titular_contracte_de_gas"] = (
            residence_data.get("titular_contracte_de_gas", "") == persona_id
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
        persona["situacio_laboral"] = persona.get(
            "situacio_laboral", persona.get("situacio_laboral_init")
        )
        if persona["titular_hipoteca"]:
            persona["temps_empadronat_habitatge_actual"] = residence_data.get(
                "titular_hipoteca_temps_empadronat", "no_empadronat"
            )
        if persona["titular_contracte_de_lloguer"]:
            persona["temps_empadronat_habitatge_actual"] = residence_data.get(
                "titular_contracte_lloguer_temps_empadronat", "no_empadronat"
            )
        if persona["titular_habitatge"]:
            persona["temps_empadronat_habitatge_actual"] = residence_data.get(
                "titular_habitatge_temps_empadronat", "no_empadronat"
            )
        tie_equivalences = ["tie", "registre_ciutadans", "sollicitud_asil", "NIE"]
        if persona.get("tipus_document_identitat") in tie_equivalences:
            persona["tipus_document_identitat"] = "tie"
    return form_input


def parse_unitat_de_convivencia(form_input):
    residence_data = form_input.pop("residencia")
    residence_data["persones_que_conviuen"] = [
        persona for persona in form_input.get("persones", {}).keys()
    ]
    form_input["unitats_de_convivencia"] = {"unitat_de_convivencia": residence_data}
    return form_input


def parse_custodias(form_input):
    """
    FIXME:
    This is required because to manage families from "custodias" data is a bit problematic. It could
    happen that some cases cause issues and not unexpected exceptions. Here we are going to deal
    with the next cases (A, B, C... are individuals, H¹, H²... are children, - means nobody):
    - Couples [A, B, H¹], [A, B, H²]... Are common and non-problematic cases. Children from the same
      couple.
      Resolved as "custodia total" on family. Familia: [A, B, H¹, H²...]
    - Couples [A, H¹], [B, H²]... Are common and non-problematic cases. Only one person with one or
      several children.
      Resolved as "custodia compartida" on family. Families: [A, H¹], [B, H²]...
    - Couples [A, B, H¹], [A, H²]... People with partners that together have children and one of
      those persons has sole custody of another child.
      Resolved as "custodia compartida" on family. Familia: [A, B, H¹, H²]...
    - Couples [A, B, H¹], [A, C, H²]... Shared partners with different children on each couple.
      Nowadays this is problematic, since the law does not consider these cases.
      Resolved as "custodia total" on family. Families: [A, B, H¹, H²...], [C]...
    This method tries to fix all these problematics and reorder families so the next method to be
    executed (parse_familia) does not make any problematic choice. At the same time it assigns the
    custodia to children individually.
    """

    def get_couple(custodia):
        custodia_values = list(set(custodia.values()))
        custodia_values = (
            custodia_values
            if len(custodia_values) == 2
            else custodia_values + ["ningu_mes"]
        )
        values = [v for v in custodia_values if v not in NO_CUSTODIA]
        values.sort()
        return values

    def get_tipus_custodia(custodia):
        all_current_ids = unfiltered_keys_in_custodia_data(custodia)
        return "compartida" if "no_conviu" in all_current_ids else "total"

    def append_custodia(prev_custodia, new_custodia):
        type_custodies = (prev_custodia["custodia_type"], new_custodia["custodia_type"])
        return dict(
            children=prev_custodia["children"] + [new_custodia["child"]],
            custodia_type="compartida" if "compartida" in type_custodies else "total",
            te_carnet_familia_numerosa=prev_custodia["te_carnet_familia_numerosa"]
            or new_custodia["te_carnet_familia_numerosa"],
            te_carnet_monoparental=prev_custodia["te_carnet_monoparental"]
            or new_custodia["te_carnet_monoparental"],
        )

    families, persones = form_input["families"], form_input["persones"]

    # Lets arrange data in a new way that will be easier to deal with
    new_custodies_list = [
        dict(
            couple=get_couple(custodia),
            child=child,
            custodia_type=get_tipus_custodia(familia),
            te_carnet_familia_numerosa=familia.get("te_carnet_familia_numerosa", False),
            te_carnet_monoparental=familia.get("te_carnet_monoparental", False),
        )
        for familia in families
        for child, custodia in familia["custodies"].items()
    ]

    # Lets mount the custodia structure
    children_custodia_dict = {
        custodia["child"]: custodia["custodia_type"] for custodia in new_custodies_list
    }
    form_input["custodies"] = {
        "custodia": {
            "total": [
                child
                for child, custodia in children_custodia_dict.items()
                if custodia == "total"
            ],
            "compartida": [
                child
                for child, custodia in children_custodia_dict.items()
                if custodia == "compartida"
            ],
        }
    }

    # this gives priority to the couple where the main persona is, after that, couples with two people,
    # and then couples with only one person. If the main persona appears in a couple with only them,
    # then other couple with two people will get priority.
    main_persona = next(
        iter(
            persona["id"]
            for persona in persones.values()
            if persona.get("is_the_person_in_front_of_the_computer", False)
        ),
        None,
    )
    new_custodies_list.sort(
        key=lambda x: 3 + len(x["couple"])
        if main_persona in x["couple"]
        else len(x["couple"]),
        reverse=True,
    )

    # This will fix all the cases, rearranging data as it is said in previous comments about couples
    # organization, and dealing with all problematic cases.
    new_custodies_dict_by_couples = {}
    people_in_custodies = []
    for custodia in new_custodies_list:
        couple = tuple(custodia["couple"])
        if couple in new_custodies_dict_by_couples.keys():
            new_custodies_dict_by_couples[couple] = append_custodia(
                new_custodies_dict_by_couples[couple], custodia
            )
        elif all(person not in people_in_custodies for person in couple):
            new_custodies_dict_by_couples[couple] = dict(
                children=[custodia["child"]],
                custodia_type=custodia["custodia_type"],
                te_carnet_familia_numerosa=custodia["te_carnet_familia_numerosa"],
                te_carnet_monoparental=custodia["te_carnet_monoparental"],
            )
            people_in_custodies.extend(couple)
        else:
            custodies_to_update = {}
            for persona in couple:
                for prev_couple, prev_custodia in new_custodies_dict_by_couples.items():
                    if persona in prev_couple:
                        custodies_to_update[prev_couple] = append_custodia(
                            new_custodies_dict_by_couples[prev_couple], custodia
                        )
                    else:
                        one_person_couple = (persona,)
                        custodies_to_update[one_person_couple] = dict(
                            children=[],
                            custodia_type="total",
                            te_carnet_familia_numerosa=custodia[
                                "te_carnet_familia_numerosa"
                            ],
                            te_carnet_monoparental=custodia["te_carnet_monoparental"],
                        )
                        people_in_custodies.append(persona)
            new_custodies_dict_by_couples.update(custodies_to_update)

    # At this point custodies are fixed (or, at least, patched). Now lets place it for being
    # consumed by the parse_familia function.

    form_input["families"] = [
        dict(
            custodia_type=familia["custodia_type"],
            te_carnet_familia_numerosa=familia["te_carnet_familia_numerosa"],
            te_carnet_monoparental=familia["te_carnet_monoparental"],
            custodies={
                child: dict(
                    primer=couple[0] if len(couple) > 0 else None,
                    segon=None if len(couple) < 2 else couple[1],
                )
                for child in familia["children"]
            },
        )
        for couple, familia in new_custodies_dict_by_couples.items()
    ]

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
        # assert (
        #     "relacio_parentiu" not in x.keys()
        #     or x["relacio_parentiu"] in FORMA_PART_DE_FAMILIA + SUSTENTADORS
        # )
        return (
            x.get("relacio_parentiu", "") != "fill"
            or x["edat"] < 26
            or x["te_algun_grau_de_discapacitat_reconegut"]
        )

    def unwrap_family_members(current):
        people = (
            current["sustentadors"]
            + current["menors"]
            + current["sustentadors_i_custodia"]
            + current["altres_familiars"]
            + current["altres_persones"]
        )
        return [person for person in people if person not in NO_CUSTODIA]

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
    all_custodies_data = [data for data in all_custodies_data if data["custodies"]]
    if not all_custodies_data:
        all_custodies_data += [{"custodies": {}, "is_familia_principal": True}]
    form_input["families"] = {
        f"familia_{idx}": parse_familia(
            custodia_data, form_input["persones"], all_people_id_in_custodies_data
        )
        for idx, custodia_data in enumerate(all_custodies_data)
    }
    # When there are people who are not in custodies data and, due to this, not added to families,
    # OpenFisca counts them into a new non-controlled family. So you get errors due to a missmatch
    # between properties assigned and not assigned. Adding them to altres_familiars of a secondary
    # family solves those problems and does not have an impact on the processed data.
    people_id_assigned = [
        member
        for current_family in form_input["families"].values()
        for member in unwrap_family_members(current_family)
    ]
    people_id_not_assigned = [
        persona_id
        for persona_id in form_input["persones"].keys()
        if persona_id not in people_id_assigned
    ]
    if people_id_not_assigned and len(form_input["families"].keys()):
        last_family = list(form_input["families"].keys())[-1]
        form_input["families"][last_family]["altres_familiars"].extend(
            people_id_not_assigned
        )

    return form_input


def parse(form_input):
    form_input = parse_persones(form_input)
    form_input = parse_custodias(form_input)
    form_input = parse_unitat_de_convivencia(form_input)
    form_input = parse_families(form_input)
    form_input = parse_origens(form_input)
    return form_input
