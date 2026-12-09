import { isClinicalSandboxSite } from '../netlify/clinical-sandbox-lib/perimeter.mjs';

if (!isClinicalSandboxSite({
  expectedId: process.env.GASI_CLINICAL_SANDBOX_SITE_ID,
  actualId: process.env.SITE_ID,
  siteName: process.env.SITE_NAME,
  enabled: process.env.GASI_CLINICAL_SANDBOX_ENABLED,
})) {
  console.error('Clinical QA build refused: not the dedicated sandbox site.');
  process.exit(1);
}
