// @flow
import { Map } from "immutable";

import type { Person, PersonID, PersonsState } from "../types";
import type { PersonActions } from "./PersonsActions";

function removePerson(
  state: PersonsState,
  personIDToBeRemoved: PersonID,
): PersonsState {
  return state.delete(personIDToBeRemoved);
}

function addPerson(state: PersonsState, personToBeAdded: Person): PersonsState {
  return state.set(personToBeAdded.id, personToBeAdded);
}

function fixPersonFields(obj) {
  if (obj.hasOwnProperty('ingressos_bruts_ultims_sis_mesos') && !obj.hasOwnProperty('ingressos_bruts_ultims_dos_mesos')) {
    obj.ingressos_bruts_ultims_dos_mesos = parseFloat(obj.ingressos_bruts_ultims_sis_mesos) / 3;
  }
  return obj
}


function updatePerson(
  state: PersonsState,
  personToBeUpdated: Person,
): PersonsState {
  return addPerson(state, personToBeUpdated);
}

export function serialize(state: PersonsState): Person[] {
  return state.toArray();
}

export function initPersonState(
  initialValues: Array<Object> = [],
): PersonsState {
  const initialValuesAsObject: Object = initialValues.reduce(function (
    acc,
    cur,
  ) {
    acc[cur.id] = cur;
    return acc;
  }, {});
  return Map(initialValuesAsObject);
}

export default function (
  state: PersonsState = initPersonState(),
  action: PersonActions,
): PersonsState {
  switch (action.type) {
    case "ADD_PERSON":
      return addPerson(state, action.person);
    case "REMOVE_PERSON":
      return removePerson(state, action.personID);
    case "UPDATE_PERSON":
      return updatePerson(state, action.person);
    case "SHOW_SIMULATION":
      let persones = action.payload.form.persones;
      Object.keys(persones).forEach(function (key) {
        let current = persones[key];
        fixPersonFields(current)
        state = addPerson(state, current);
      });
      return state;
    default:
      return state;
  }
}
