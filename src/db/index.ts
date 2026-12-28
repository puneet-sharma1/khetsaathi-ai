import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

function shouldEnableSsl(connectionString?: string, host?: string): boolean {
  const sslFlag = (process.env['DB_SSL'] || '').toLowerCase();
  if (sslFlag === 'true' || sslFlag === '1' || sslFlag === 'require') return true;
  if (sslFlag === 'false' || sslFlag === '0' || sslFlag === 'disable') return false;

  if (connectionString) {
    try {
      const parsed = new URL(connectionString);
      const sslMode = parsed.searchParams.get('sslmode')?.toLowerCase();
      if (sslMode === 'disable') return false;
      if (sslMode === 'require' || sslMode === 'verify-ca' || sslMode === 'verify-full') {
        return true;
      }
      const hostname = parsed.hostname.toLowerCase();
      if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  if (host) {
    const normalized = host.toLowerCase();
    if (normalized.includes('supabase.com') || normalized.includes('supabase.co')) {
      return true;
    }
  }

  return false;
}

export const createPool = () => {
  if (!global._postgresPool) {
    const databaseUrl = process.env['DATABASE_URL']?.trim();
    const sqlHost = process.env['SQL_HOST'];

    global._postgresPool = databaseUrl
      ? new Pool({
          connectionString: databaseUrl,
          ssl: shouldEnableSsl(databaseUrl) ? { rejectUnauthorized: false } : undefined,
          max: 10,
          connectionTimeoutMillis: 15000,
        })
      : new Pool({
          host: sqlHost,
          user: process.env['SQL_USER'],
          password: process.env['SQL_PASSWORD'],
          database: process.env['SQL_DB_NAME'],
          ssl: shouldEnableSsl(undefined, sqlHost) ? { rejectUnauthorized: false } : undefined,
          max: 10,
          connectionTimeoutMillis: 15000,
        });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });
