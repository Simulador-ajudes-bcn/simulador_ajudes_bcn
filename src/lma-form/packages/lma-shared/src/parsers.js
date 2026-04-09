import slugify from "slugify";

function createRandom() {
  // http://www.ietf.org/rfc/rfc4122.txt
  let s = [];
  const hexDigits = "0123456789abcdef";
  for (let i = 0; i < 36; i++) {
    s[i] = hexDigits.substr(Math.floor(Math.random() * 0x10), 1);
  }
  s[14] = "4"; // bits 12-15 of the time_hi_and_version field to 0010
  s[19] = hexDigits.substr((s[19] & 0x3) | 0x8, 1); // bits 6-7 of the clock_seq_hi_and_reserved to 01
  s[8] = s[13] = s[18] = s[23] = "-";

  return s.join("");
}

function createForPerson(person_name, other_uids) {
  let person_nom = person_name.replace(".", " ");
  let initial_name = slugify(person_nom, { lower: true });
  let name = initial_name;
  let idx = 1;
  let forbidden = ["ningu_mes", "no_conviu", "no_llum", "no_aigua", "no_gas"];
  while (other_uids.includes(name) || forbidden.includes(name)) {
    name = `${initial_name}-${idx}`;
    idx++;
  }
  return name;
}

export function front2back(formData) {
  const personId =
    (formData["1"].nom ?? false)
      ? createForPerson(formData["1"].nom, [])
      : createRandom();

  return {
    form: {
      persones: {
        [personId]: {
          ...formData["1"],
          id: personId,
          is_the_person_in_front_of_the_computer: true,
        },
      },
      families: [],
      residencia: { ...formData["2"], valor_de_patrimoni: 8 }, // FIXME: Remove this valor de patrimoni
    },
    language: "ca",
    parent_simulation_id: null,
    is_professional: false,
  };
}
export function back2front(backendData) {
  if (!backendData?.form) {
    return {};
  }

  const form = backendData.form;
  const frontData = {};

  // Extract person data from persones object
  if (form.persones) {
    const personIds = Object.keys(form.persones);
    if (personIds.length > 0) {
      const firstPersonId = personIds[0];
      const personData = { ...form.persones[firstPersonId] };

      // Remove backend-specific fields that aren't part of the form
      delete personData.id;
      delete personData.is_the_person_in_front_of_the_computer;

      frontData["1"] = personData;
    }
  }

  // Extract residencia data
  if (form.residencia) {
    const residenciaData = { ...form.residencia };

    // Remove backend-specific fields
    delete residenciaData.valor_de_patrimoni;

    frontData["2"] = residenciaData;
  }

  return frontData;
}
