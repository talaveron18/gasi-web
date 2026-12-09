import type { Context } from '@netlify/functions';
import guardedClinic from '../functions/internal-clinical-guarded.mts';
import personalInbox from '../functions/internal-personal-inbox.mts';
import { getSandboxResponse, sandboxRoute } from '../clinical-sandbox-lib/perimeter.mjs';

export default async function stagedClinic(req: Request, context: Context) {
  const user = (context as Context & { user?: { id?: string } }).user;
  const status = getSandboxResponse({
    site: {
      expectedId: Netlify.env.get('GASI_CLINICAL_SANDBOX_SITE_ID'),
      actualId: context.site?.id,
      siteName: context.site?.name,
      enabled: Netlify.env.get('GASI_CLINICAL_SANDBOX_ENABLED'),
    },
    userId: user?.id,
    databaseUrl: Netlify.env.get('GASI_CLINICAL_SANDBOX_DB_URL'),
    databaseHost: Netlify.env.get('GASI_CLINICAL_SANDBOX_DB_HOST'),
  });
  if (status) {
    return Response.json({ detail: 'Acceso al entorno de prueba no disponible' }, {
      status, headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
    });
  }

  const url = sandboxRoute(req.url);
  if (!url) return Response.json({ detail: 'Ruta de prueba no disponible' }, {
    status: 404, headers: { 'cache-control': 'no-store' },
  });
  const request = new Request(url, req);
  if (url.pathname === '/api/internal-personal-inbox') return personalInbox(request);
  return guardedClinic(request, context);
}
