import {detectaFamiliesAPartirDeCustodies} from "../../family/detectaFamiliesAPartirDeCustodies";
import {possiblesParellesDe} from "../../family/FamilyForm";
import type {Person} from "../../types";
import type {SimulationData} from "../../results/FetchSimulationAction";
import {getI18n} from 'react-i18next';
import {getFamilies} from '../../family/FamilyFunctions';


const toKey = (persons: Array<Person>) => persons.sort().join('');

function findAPartnerForMonoparentalFamilies(familiesFromCustodies, parelles, persons) {
  return Object.values(familiesFromCustodies).map(familia => {
        if (familia.sustentadors_i_custodia.length === 1 || familia.sustentadors_i_custodia[1] === 'no_conviu' || familia.sustentadors_i_custodia[1] === 'ningu_mes') {
          const sustentador = familia.sustentadors_i_custodia[0];
          const possibleParella = typeof parelles !== 'undefined' && typeof parelles[sustentador] !== 'undefined'
              ? parelles[sustentador]
              : possiblesParellesDe(persons.filter(persona => persona.id === sustentador)[0], persons).map((persona: Person) => persona.id)[0];
          if (typeof possibleParella !== 'undefined') {
            familia.sustentadors_i_custodia[1] = possibleParella;
            familia.monoparental = false;
          }
        }
        return familia;
      }
  )
}

function merge_two_families(first_family, second_family) {

  return {
    sustentadors_i_custodia: first_family.sustentadors_i_custodia,
    menors: [...first_family.menors, ...second_family.menors],
    monoparental: false,
    tipus_custodia: first_family.tipus_custodia
  };
}

const consolidate_families = (families) => {
  return families.reduce((acc, familia) => {
    acc[toKey(familia.sustentadors_i_custodia)] = typeof acc[toKey(familia.sustentadors_i_custodia)] !== 'undefined' ?
        merge_two_families(acc[toKey(familia.sustentadors_i_custodia)], familia) : familia;
    return acc;
  }, {})
};

export const families016 = (custodies, persons) => {
  const familiesFromCustodies = detectaFamiliesAPartirDeCustodies(custodies, persons);
  return consolidate_families(findAPartnerForMonoparentalFamilies(familiesFromCustodies, undefined, persons));

};

function cleanObject(obj) {
  return Object.fromEntries(
    Object.entries(obj).filter(([key, value]) => value !== null && value !== "")
  );
}

export const buildRequest = (simulationData: SimulationData) => {
  const personesDictionary = Object.fromEntries(simulationData.persons._root.entries);
  const persones = Object.fromEntries(
    Object.entries(personesDictionary).map(([key, value]) => [key, cleanObject(value)])
  );
  const residence_object = cleanObject(simulationData.residence);
  let currentConfigLanguage = getI18n().language.substring(0, 2);
  let lang = (["ca", "en", "es"].includes(currentConfigLanguage)) ? currentConfigLanguage : "ca";
  let parent_simulation_id = (simulationData.results && (simulationData.results.initialSimulationId || simulationData.results.simulationID));
  return {
    form: {
      persones: persones,
      families: getFamilies(simulationData.family),
      residencia: {...residence_object, is_pregnant: residence_object.is_pregnant || simulationData.family.embarac || false}
    },
    language: lang,
    parent_simulation_id: (simulationData.results && simulationData.results.initialSimulationId) || parent_simulation_id,
    is_professional: simulationData.step.isProfessional || false,
  };
};
