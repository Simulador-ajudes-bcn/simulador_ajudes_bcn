async function getClientId() {
  return fetch("/clientid.json")
    .then((res) => res.json())
    .then((json) => json.clientId)
    .catch(console.error);
}

async function getStats() {
  let clientId = IS_DEV ? null : await getClientId();
  return fetch(`${FRONT_URL}/stats`, {
    method: "GET",
    headers: {
      "x-ibm-client-id": clientId,
    },
  })
    .then((response) => {
      return response.json();
    })
    .then((json) => {
      return json;
    })
    .catch(console.error);
}
