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
  // 1. Parse persones from _people array to object with person IDs
  const people = formData?.persones?._people || [];
  const personIds = [];
  const personesObj = {};

  people.forEach((person) => {
    const personData = person.data || {};
    const personId = personData.nom
      ? createForPerson(personData.nom, personIds)
      : createRandom();

    personIds.push(personId);

    // Convert edat to number if it's a string
    const personDataCopy = { ...personData };
    if (personDataCopy.edat) {
      personDataCopy.edat = parseInt(personDataCopy.edat, 10);
    }

    // Convert ingressos fields to numbers
    if (personDataCopy.ingressos_bruts) {
      personDataCopy.ingressos_bruts = parseFloat(personDataCopy.ingressos_bruts);
    }
    if (personDataCopy.ingressos_bruts_ultims_dos_mesos) {
      personDataCopy.ingressos_bruts_ultims_dos_mesos = parseFloat(personDataCopy.ingressos_bruts_ultims_dos_mesos);
    }
    if (personDataCopy.ingressos_bruts_ultims_sis_mesos) {
      personDataCopy.ingressos_bruts_ultims_sis_mesos = parseFloat(personDataCopy.ingressos_bruts_ultims_sis_mesos);
    }

    personesObj[personId] = {
      ...personDataCopy,
      id: personId
    };
  });

  // 2. Parse familia data to create families array
  const familiaData = formData?.familia || {};
  const custodies = {};

  // Parse guardia_custodia fields
  Object.keys(familiaData).forEach(key => {
    const match = key.match(/^guardia_custodia_(\d+)_([12])$/);
    if (match) {
      const personIndex = parseInt(match[1], 10);
      const guardianNumber = match[2]; // "1" or "2"
      const value = familiaData[key];

      // Get the person ID for this index
      if (personIndex < personIds.length) {
        const childId = personIds[personIndex];

        if (!custodies[childId]) {
          custodies[childId] = {};
        }

        // Map value: "person_X" -> personIds[X], or keep as-is for special values
        let mappedValue = value;
        const personMatch = value?.match(/^person_(\d+)$/);
        if (personMatch) {
          const guardianIndex = parseInt(personMatch[1], 10);
          if (guardianIndex < personIds.length) {
            mappedValue = personIds[guardianIndex];
          }
        }

        custodies[childId][guardianNumber === "1" ? "primer" : "segon"] = mappedValue;
      }
    }
  });

  const families = Object.keys(custodies).length > 0 ? [{
    custodies,
    te_carnet_monoparental: familiaData.can_be_monoparental || false,
    te_carnet_familia_numerosa: familiaData.can_be_nombrosa || false
  }] : [];

  // 3. Parse residencia data
  const residenciaData = formData?.residencia || {};
  const residenciaDataCopy = { ...residenciaData };

  // Remove frontend-specific fields
  delete residenciaDataCopy._fetched;

  // Add is_pregnant from familia.embarac
  residenciaDataCopy.is_pregnant = familiaData.embarac || false;

  // Map titular fields: "person_X" -> personIds[X], keep special values as-is
  [
    'titular_contracte_de_llum',
    'titular_contracte_de_gas',
    'titular_contracte_daigua',
    'titular_contracte_de_lloguer_id',
    'titular_habitatge_id',
    'titular_hipoteca_id'
  ].forEach(field => {
    if (residenciaDataCopy[field]) {
      const value = residenciaDataCopy[field];
      const personMatch = value.match(/^person_(\d+)$/);
      if (personMatch) {
        const index = parseInt(personMatch[1], 10);
        if (index < personIds.length) {
          residenciaDataCopy[field] = personIds[index];
        }
      }
      // Keep special values like "no-llum", "no-gas", "no-aigua", "no-conviu" as-is
    }
  });

  // Convert numeric fields from strings to numbers
  if (residenciaDataCopy.import_del_lloguer) {
    residenciaDataCopy.import_del_lloguer = parseFloat(residenciaDataCopy.import_del_lloguer);
  }
  if (residenciaDataCopy.import_deute_en_el_pagament_del_lloguer) {
    residenciaDataCopy.import_deute_en_el_pagament_del_lloguer = parseFloat(residenciaDataCopy.import_deute_en_el_pagament_del_lloguer);
  }
  if (residenciaDataCopy.ingressos_bruts_persones_no_unitat_familiar) {
    residenciaDataCopy.ingressos_bruts_persones_no_unitat_familiar = parseFloat(residenciaDataCopy.ingressos_bruts_persones_no_unitat_familiar);
  }

  return {
    form: {
      persones: personesObj,
      families,
      residencia: residenciaDataCopy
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

  // 1. Convert persones object to _people array
  if (form.persones) {
    const personIds = Object.keys(form.persones);

    // Sort personIds so that the person with "is_the_person_in_front_of_the_computer" comes first
    const sortedPersonIds = personIds.sort((aId, bId) => {
      const aPerson = form.persones[aId];
      const bPerson = form.persones[bId];

      const aIsInFront = aPerson.is_the_person_in_front_of_the_computer === true;
      const bIsInFront = bPerson.is_the_person_in_front_of_the_computer === true;

      if (aIsInFront && !bIsInFront) return -1;
      if (!aIsInFront && bIsInFront) return 1;
      return 0;
    });

    const peopleArray = sortedPersonIds.map((personId, index) => {
      const personData = { ...form.persones[personId] };

      // Remove backend-specific fields
      delete personData.id;

      // Convert numeric fields to strings where needed for form inputs
      if (personData.edat !== undefined) {
        personData.edat = String(personData.edat);
      }
      if (personData.ingressos_bruts !== undefined) {
        personData.ingressos_bruts = String(personData.ingressos_bruts);
      }
      if (personData.ingressos_bruts_ultims_dos_mesos !== undefined) {
        personData.ingressos_bruts_ultims_dos_mesos = String(personData.ingressos_bruts_ultims_dos_mesos);
      }
      if (personData.ingressos_bruts_ultims_sis_mesos !== undefined) {
        personData.ingressos_bruts_ultims_sis_mesos = String(personData.ingressos_bruts_ultims_sis_mesos);
      }

      return {
        index,
        data: personData
      };
    });

    frontData.persones = {
      _people: peopleArray,
      _mode: "list",
      _currentPersonIndex: null
    };

    // Also set unitat-familiar
    frontData["unitat-familiar"] = {
      num_persones: peopleArray.length
    };

    // 2. Convert families to familia page data
    const familiaData = {};

    if (form.families && form.families.length > 0) {
      const family = form.families[0];

      familiaData.can_be_monoparental = family.te_carnet_monoparental || false;
      familiaData.can_be_nombrosa = family.te_carnet_familia_numerosa || false;

      // Convert custodies back to guardia_custodia_X_Y format
      if (family.custodies) {
        Object.keys(family.custodies).forEach(childId => {
          const custody = family.custodies[childId];

          // Find the index of this child in sortedPersonIds
          const childIndex = sortedPersonIds.indexOf(childId);

          if (childIndex !== -1) {
            // Map guardian IDs back to "person_X" format
            const mapGuardian = (guardianId) => {
              const guardianIndex = sortedPersonIds.indexOf(guardianId);
              if (guardianIndex !== -1) {
                return `person_${guardianIndex}`;
              }
              // Return as-is for special values like "ningu_mes", "no_conviu"
              return guardianId;
            };

            if (custody.primer) {
              familiaData[`guardia_custodia_${childIndex}_1`] = mapGuardian(custody.primer);
            }
            if (custody.segon) {
              familiaData[`guardia_custodia_${childIndex}_2`] = mapGuardian(custody.segon);
            }
          }
        });
      }
    }

    // Get embarac from residencia.is_pregnant
    familiaData.embarac = form.residencia?.is_pregnant || false;

    frontData.familia = familiaData;
  }

  // 3. Convert residencia data
  if (form.residencia) {
    const residenciaData = { ...form.residencia };

    // Remove is_pregnant (moved to familia.embarac)
    delete residenciaData.is_pregnant;

    // Map titular fields: person IDs -> "person_X"
    if (form.persones) {
      const personIds = Object.keys(form.persones);

      // Sort personIds so that the person with "is_the_person_in_front_of_the_computer" comes first
      const sortedPersonIds = personIds.sort((aId, bId) => {
        const aPerson = form.persones[aId];
        const bPerson = form.persones[bId];

        const aIsInFront = aPerson.is_the_person_in_front_of_the_computer === true;
        const bIsInFront = bPerson.is_the_person_in_front_of_the_computer === true;

        if (aIsInFront && !bIsInFront) return -1;
        if (!aIsInFront && bIsInFront) return 1;
        return 0;
      });

      [
        'titular_contracte_de_llum',
        'titular_contracte_de_gas',
        'titular_contracte_daigua',
        'titular_contracte_de_lloguer_id',
        'titular_habitatge_id',
        'titular_hipoteca_id'
      ].forEach(field => {
        if (residenciaData[field]) {
          const value = residenciaData[field];
          const index = sortedPersonIds.indexOf(value);
          if (index !== -1) {
            residenciaData[field] = `person_${index}`;
          }
          // Keep special values like "no-llum", "no-gas", "no-aigua", "no-conviu" as-is
        }
      });
    }

    // Convert numeric fields to strings where needed
    if (residenciaData.import_del_lloguer !== undefined) {
      residenciaData.import_del_lloguer = String(residenciaData.import_del_lloguer);
    }
    if (residenciaData.import_deute_en_el_pagament_del_lloguer !== undefined) {
      residenciaData.import_deute_en_el_pagament_del_lloguer = String(residenciaData.import_deute_en_el_pagament_del_lloguer);
    }
    if (residenciaData.ingressos_bruts_persones_no_unitat_familiar !== undefined) {
      residenciaData.ingressos_bruts_persones_no_unitat_familiar = String(residenciaData.ingressos_bruts_persones_no_unitat_familiar);
    }

    frontData.residencia = residenciaData;
  }

  return frontData;
}
