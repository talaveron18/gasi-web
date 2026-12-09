import { getPortalHandoff } from './portalHandoff.mjs';

// The commercial Netlify deployment intentionally excludes student and
// internal-clinical authentication APIs. Do not show usable login forms until
// their authenticated backends have been separately deployed and audited.
// Enabling a frontend flag alone never makes those APIs available.
export const STUDENT_PORTAL_ENABLED = process.env.REACT_APP_STUDENT_PORTAL_ENABLED === 'true';
export const INTERNAL_PORTAL_ENABLED = process.env.REACT_APP_INTERNAL_PORTAL_ENABLED === 'true';

// Exact URLs are opt-in. Do not set them in the commercial build until each
// platform has passed its own readiness checklist (see docs/PRIVATE_PLATFORM_HANDOFF.md).
export const PRIVATE_QA_GATEWAY = process.env.REACT_APP_GASI_QA_PORTAL_LINKS === 'true';
export const PORTAL_HANDOFF = getPortalHandoff({
  privateQa: PRIVATE_QA_GATEWAY,
  student: process.env.REACT_APP_GASI_STUDENT_PORTAL_URL,
  team: process.env.REACT_APP_GASI_TEAM_PORTAL_URL,
});
