import pg from 'pg';
import { isDedicatedDatabase } from './perimeter.mjs';
import { bindSql } from './parameterized-sql.mjs';

const clients = new Map<string, { pool: InstanceType<typeof pg.Pool>, sql: (chunks: TemplateStringsArray, ...values: unknown[]) => Promise<any[]> }>();

export function getDatabase(options?: { connectionString?: string }) {
  const url = options?.connectionString ?? '';
  const host = Netlify.env.get('GASI_CLINICAL_SANDBOX_DB_HOST');
  if (!isDedicatedDatabase(url, host)) throw new Error('clinical_sandbox_database_not_configured');
  const cached = clients.get(url);
  if (cached) return cached;
  const pool = new pg.Pool({connectionString:url,max:5,connectionTimeoutMillis:10_000,idleTimeoutMillis:30_000});
  const db = { pool, sql: async (chunks:TemplateStringsArray,...values:unknown[]) => {
    const q = bindSql(chunks, values);
    return (await pool.query(q.text, q.values)).rows;
  }};
  clients.set(url, db);
  return db;
}
