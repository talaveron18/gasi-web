import { existsSync, readFileSync } from 'node:fs';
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

for (const path of ['../package.json','../netlify/package.json']) {
  const json=JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
  if (json.dependencies?.['@netlify/database'] || json.devDependencies?.['@netlify/database']) {
    console.error('Clinical QA build refused: automatic database provisioning dependency present.');
    process.exit(1);
  }
}
if (existsSync(new URL('../netlify/database/migrations/',import.meta.url))) {
  console.error('Clinical QA build refused: automatic migration directory present.');
  process.exit(1);
}
