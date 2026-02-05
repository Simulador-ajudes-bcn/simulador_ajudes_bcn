async function getClientId() {
  return fetch("/clientid")
    .then((res) => res.json())
    .then((json) => json.clientId)
    .catch(console.error);
}

async function getStats() {
  let clientId = IS_DEV ? null : await getClientId();
  return fetch(`/stats`, {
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
