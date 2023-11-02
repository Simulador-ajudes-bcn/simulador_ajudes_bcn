RELACIONS_NO_FAMILIARS = ["cap", "altres"]
FORMA_PART_DE_FAMILIA = ["parella", "infant_acollit", "fill"]
NO_CUSTODIA = ["ningu_mes", "no_conviu"]
SUSTENTADORS = ["parella", "gendre", "cunyat", "pare", "avi"]


def membres_familia_id_unfiltered(familia):
    return [
        person
        for child, custodia in familia["custodies"].items()
        for person in [child, custodia["primer"], custodia["segon"]]
    ]


def membres_familia_id(familia):
    people = membres_familia_id_unfiltered(familia)
    people = [person for person in people if person not in NO_CUSTODIA]
    return list(set(people))


def tipus_custodia(familia):
    people = membres_familia_id_unfiltered(familia)
    return "compartida" if "no_conviu" in people else "total"


def selecciona_familiars(persones):
    return [
        persona["id"]
        for persona in persones
        if "relacio_parentiu" in persona.keys()
        and persona["relacio_parentiu"] not in RELACIONS_NO_FAMILIARS
    ]


def selecciona_all_familiars(persones):
    return [
        persona["id"]
        for persona in persones
        if "relacio_parentiu" not in persona.keys()
        or persona["relacio_parentiu"] not in RELACIONS_NO_FAMILIARS
    ]


def selecciona_no_familiars(persones):
    return [
        persona["id"]
        for persona in persones
        if "relacio_parentiu" in persona.keys()
        and persona["relacio_parentiu"] in RELACIONS_NO_FAMILIARS
    ]


def familia_fins_a_segon_grau(persones):
    return dict(
        familiars=selecciona_all_familiars(persones),
        no_familiars=selecciona_no_familiars(persones),
    )


def familia_rai(persones):
    def forma_part_familia_rai(persona):
        if persona.get("is_the_person_in_front_of_the_computer", False):
            return True
        relacio_parentiu = persona["relacio_parentiu"]
        if relacio_parentiu not in FORMA_PART_DE_FAMILIA:
            return False
        if relacio_parentiu == "fill":
            if (
                persona["edat"] < 26
                or persona["te_algun_grau_de_discapacitat_reconegut"]
            ):
                return True
            return False
        return True

    return dict(
        familiars=[
            persona["id"] for persona in persones if forma_part_familia_rai(persona)
        ]
    )


def families_nombroses(families):
    families_nombroses = [
        [persona_id for persona_id in membres_familia_id(familia)]
        for familia in families
        if familia.get("te_carnet_familia_numerosa", False)
    ]
    return {
        f"familia_nombrosa_{idx}": dict(familiars=familia)
        for idx, familia in enumerate(families_nombroses)
    }


def is_sustentador(persona):
    if persona.get("is_the_person_in_front_of_the_computer", False):
        return True
    return persona["relacio_parentiu"] in SUSTENTADORS


def parse_familia(familia, persones, idx):
    membres_id = membres_familia_id(familia)
    principal = [
        membre_id
        for membre_id in membres_id
        if persones[membre_id].get("is_the_person_in_front_of_the_computer", False)
    ]
    is_familia_principal = any(principal)
    principal = principal[0] if is_familia_principal else None
    familia_membres = [persones[membre_id] for membre_id in membres_id]
    tipus_familia_monoparental = (
        "general" if familia.get("te_carnet_monoparental", False) else "nop"
    )
    # Is a "menor" to take into account when being in custodies keys any of their 2 values is a
    # valid custodia.
    menors = [
        menor
        for menor in familia["custodies"].keys()
        if not all([key in familia["custodies"][menor].values() for key in NO_CUSTODIA])
    ]
    sustentadors_i_custodia = [
        membre_id
        for membre_id in membres_id
        if membre_id not in menors and is_sustentador(persones[membre_id])
    ]
    familiars_no_menors = [
        membre
        for membre in selecciona_familiars(familia_membres)
        if membre not in menors and membre not in sustentadors_i_custodia
    ]
    extra = {}
    if sustentadors_i_custodia:
        extra["tipus_custodia"] = tipus_custodia(familia)
    if not menors:
        # If there are no menors then we look for sustentadors in another way
        pass

    if not sustentadors_i_custodia and not is_familia_principal:
        return None, None

    return (
        dict(
            sustentadors_i_custodia=sustentadors_i_custodia,
            menors=menors,
            tipus_familia_monoparental=tipus_familia_monoparental,
            altres_familiars=familiars_no_menors if is_familia_principal else [],
            altres_persones=selecciona_no_familiars(familia_membres)
            if is_familia_principal
            else [],
            **extra,
        ),
        principal or f"familia_{idx}",
    )


def add_sustentadors(familia, persones):
    if familia["sustentadors_i_custodia"]:
        return familia

    familia_membres_id = (
        familia["altres_familiars"] + familia["altres_persones"] + familia["menors"]
    )
    familia_membres = [persones[membre] for membre in familia_membres_id]
    sustentadors = [
        persona["id"] for persona in familia_membres if is_sustentador(persona)
    ]
    familia["sustentadors"] = sustentadors
    return sustentadors


def parse(form_input):
    family_data = form_input.pop("families")
    residence_data = form_input.pop("residencia")

    for persona_id, persona in form_input["persones"].items():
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

        # persona["en_acolliment"] = False

    residence_data["persones_que_conviuen"] = [
        persona for persona in form_input.get("persones", {}).keys()
    ]

    form_input["unitats_de_convivencia"] = {"unitat_de_convivencia": residence_data}
    form_input["families_fins_a_segon_grau"] = dict(
        familia_fins_a_segon_grau=familia_fins_a_segon_grau(
            form_input["persones"].values()
        )
    )
    form_input["families_rai"] = dict(
        familia_rai=familia_rai(form_input["persones"].values())
    )
    form_input["families_nombroses"] = families_nombroses(family_data)
    families = [
        parse_familia(familia, form_input["persones"], idx)
        for idx, familia in enumerate(family_data)
    ]
    form_input["families"] = {key: familia for familia, key in families if familia}

    return form_input
