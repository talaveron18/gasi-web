const QA_SITE = 'gasi-clinical-qa';
const QA_DATABASE = 'gasi_clinical_sandbox';
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function isClinicalSandboxSite({ expectedId, actualId, siteName, enabled }) {
  return enabled === 'true' && siteName === QA_SITE
    && typeof expectedId === 'string' && UUID.test(expectedId) && actualId === expectedId;
}

export function isDedicatedDatabase(raw, expectedHost) {
  try {
    const db = new URL(raw);
    return ['postgresql:', 'postgres:'].includes(db.protocol)
      && typeof expectedHost === 'string' && expectedHost.length > 0 && db.hostname === expectedHost
      && db.pathname === '/' + QA_DATABASE && Boolean(db.hostname && db.username && db.password)
      && ['require', 'verify-ca', 'verify-full'].includes(db.searchParams.get('sslmode'));
  } catch {
    return false;
  }
}

export function getSandboxResponse({ site, userId, databaseUrl, databaseHost }) {
  if (!isClinicalSandboxSite(site)) return 404;
  if (typeof userId !== 'string' || !userId.trim()) return 401;
  if (!isDedicatedDatabase(databaseUrl, databaseHost)) return 503;
  return null;
}

export function sandboxRoute(input) {
  const url = new URL(input);
  // Netlify redirects may retain the public URL in Request.url. That
  // path is already specific; don't let query parameters change dispatch.
  if (url.pathname === '/api/internal-personal-inbox' || url.pathname.startsWith('/api/internal-clinical/')) {
    if (url.pathname.startsWith('/api/internal-clinical/')) {
      const segments = url.pathname.slice('/api/internal-clinical/'.length).split('/');
      if (segments.some(part => !part || !/^[a-zA-Z0-9_.-]+$/.test(part) || part === '.' || part === '..')) return null;
    }
    for (const key of ['qa_api', 'qa_path', 'original_path']) url.searchParams.delete(key);
    return url;
  }
  if (url.pathname !== '/.netlify/functions/staged-clinical') return null;
  const kind = url.searchParams.getAll('qa_api');
  const path = url.searchParams.getAll('qa_path');
  if (kind.length !== 1) return null;
  if (kind[0] === 'inbox' && path.length === 0) {
    url.pathname = '/api/internal-personal-inbox';
  } else if (kind[0] === 'clinical' && path.length === 1) {
    const segments = path[0].split('/');
    if (!segments.length || segments.some(part => !part || !/^[a-zA-Z0-9_.-]+$/.test(part) || part === '.' || part === '..')) return null;
    url.pathname = '/api/internal-clinical/' + segments.join('/');
  } else {
    return null;
  }
  for (const key of ['qa_api', 'qa_path', 'original_path']) url.searchParams.delete(key);
  return url;
}
