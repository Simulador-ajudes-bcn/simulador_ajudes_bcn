const FRONT_URL = process.env.REACT_APP_API_URL || "/services/lesmevesajudes";
const IS_DEV = process.env.NODE_ENV === "development";

console.log(`const FRONT_URL = "${FRONT_URL}";`);
console.log(`const IS_DEV = ${IS_DEV};`);
