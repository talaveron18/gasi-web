// Dedicated synthetic pilot only. It must not be deployed to the Team-SSO QA or production site.
export const PILOT_SITE_NAME = "gasi-aula-piloto";
export const PILOT_HOST = PILOT_SITE_NAME + ".netlify.app";
export const PILOT_DB = "gasi_aula_pilot";
export const validPilotSiteId = value => typeof value==="string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value) &&
  value!=="e2536895-c721-4e27-b86f-38e3f64ed4a7" &&
  value!=="b93d7aeb-baba-4106-b99b-f863bed624ca";
export function validatePilotTarget({on, siteId, name, actualId, url}){
  if(on!=="true" || name!==PILOT_SITE_NAME || !validPilotSiteId(siteId) || actualId!==siteId)return false;
  if(url===undefined)return true; // build-time, no request yet
  try {const target=new URL(url); return target.protocol==="https:"&&target.host===PILOT_HOST;} catch {return false;}
}
export const isSyntheticPilotEmail = e => typeof e==="string" && e.endsWith("@gasi.test.invalid");
