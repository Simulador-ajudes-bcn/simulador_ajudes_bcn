import axios from 'axios/index';
import {buildRequest} from "./RequestBuilder";
import isDevelopment from '../isDevelopment';
import {POST_API_URL, GET_API_URL} from "../../config";

// Sorry for this!
let client_id = null;


if (isDevelopment) {
  client_id = "";
} else {
  fetch("/clientid")
    .then(res => res.json())
    .then(json => client_id = json.clientId)
    .catch(console.error);
}

class ApiClient {
  url: ?string = undefined;

  constructor() {
    this.client_id = client_id;
  }

  makeSimulation(simulationData: any) {
    const token = (window.CSRFTOKEN !== undefined) ? {'X-CSRFToken': window.CSRFTOKEN} : {}
    const requestBody = buildRequest(simulationData);
    // const urlParams = new URLSearchParams(window.location.search); const params = (urlParams.has('test')) ? "?test=1" : "";
    const params = (window.location.toString().includes("test=1")) ? "?test=1" : "";
    return axios.post(`${POST_API_URL}/lesmevesajudes/simulation${params}`, requestBody, {headers: {"x-ibm-client-id": client_id, ...token }});
  }

  getSimulation(simulationId: string) {
    return axios.get(GET_API_URL + "/lesmevesajudes/simulation/" + simulationId, {headers: {"x-ibm-client-id": client_id}});
  }

  getWealthValues(language: string, numPeople: int) {
    const url = `/frontend/wealth/${language}/${numPeople}`
    return axios.get(url); //, {headers: {"x-ibm-client-id": client_id}});
  }
}

export default ApiClient;
export {client_id};
