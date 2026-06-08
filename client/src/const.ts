export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Login goes through our own server route, which redirects to Google.
export const getLoginUrl = () => "/api/login";
