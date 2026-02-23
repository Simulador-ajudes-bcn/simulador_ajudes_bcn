const GET_API_URL = process.env.REACT_APP_GET_URL || "";  // In production this is not required, in form development you need to set it to go to backend
const POST_API_URL = process.env.REACT_APP_API_URL || "/services/lma";
const ENVIRONMENT = process.env.NODE_ENV || "development";
const STATIC_ROOT = process.env.REACT_APP_PUBLIC_URL || "";
export { GET_API_URL, POST_API_URL, ENVIRONMENT, STATIC_ROOT };
