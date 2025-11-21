const familyIdFromCustodia = (custodia) =>
  [custodia.primer, custodia.segon]
    .filter(
      (sustentadorID) =>
        sustentadorID !== "ningu_mes" && sustentadorID !== "no_conviu",
    )
    .sort()
    .join("");

/**
 * Mount family data structure for request 
 * @param {*} familyData 
 * @returns 
 */
export const getFamilies = (familyData) => {
  let custodies = Object.entries(familyData.custodies).map(
    ([child, custodia]) => ({
      familyId: familyIdFromCustodia(custodia),
      custodia: custodia,
      child: child,
    }),
  );
  let familyIds = [...new Set(custodies.map((custody) => custody.familyId))];
  let custodiesByFamily = familyIds.reduce(
    (obj, familyId) => ({
      [familyId]: custodies
        .filter((c) => c.familyId === familyId)
        .reduce(
          (custodiesMap, custodia) => ({
            [custodia.child]: custodia.custodia,
            ...custodiesMap,
          }),
          {},
        ),
      ...obj,
    }),
    {},
  );
  let families = familyIds.map((familyId) => ({
    custodies: custodiesByFamily[familyId],
    te_carnet_monoparental:
      familyData.te_carnet_monoparental !== undefined &&
      familyData.te_carnet_monoparental[familyId],
    te_carnet_familia_numerosa:
      familyData.te_carnet_familia_numerosa !== undefined &&
      familyData.te_carnet_familia_numerosa[familyId],
  }));
  return families;
};

export const receivedFamiliesToState = (families) => {
  return {
    custodies: families.reduce((acc, familia) => {
      return { ...acc, ...familia.custodies };
    }, {}),
    te_carnet_monoparental: families.reduce(
      (acc, familia) => ({
        [familyIdFromCustodia(Object.values(familia.custodies)[0])]:
          familia.te_carnet_monoparental,
        ...acc,
      }),
      {},
    ),
    te_carnet_familia_numerosa: families.reduce(
      (acc, familia) => ({
        [familyIdFromCustodia(Object.values(familia.custodies)[0])]:
          familia.te_carnet_familia_numerosa,
        ...acc,
      }),
      {},
    ),
  };
};
