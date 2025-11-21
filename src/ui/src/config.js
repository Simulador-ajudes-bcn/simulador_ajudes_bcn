const API_URL = process.env.REACT_APP_API_URL || "/services/lesmevesajudes"; // 'http://localhost:2000';
const ENVIRONMENT = process.env.NODE_ENV || "development";
const STATIC_ROOT = process.env.REACT_APP_PUBLIC_URL || "";
export { API_URL, ENVIRONMENT, STATIC_ROOT };
