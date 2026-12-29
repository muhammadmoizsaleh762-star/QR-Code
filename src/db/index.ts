import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export const createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool({
      host: process.env.SQL_HOST,
      user: process.env.SQL_USER,
      password: process.env.SQL_PASSWORD,
      database: process.env.SQL_DB_NAME,
      max: 10,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 15000,
    });

    // Prevent unhandled pool-level errors from crashing the application
    global._postgresPool.on('error', (err: any) => {
      // Idle clients in pg.Pool may be terminated when Cloud SQL scales down or idles.
      // pg.Pool automatically evicts them and re-connects on the next query.
      const isExpectedIdleClosure =
        err?.message?.includes('Connection terminated') ||
        err?.code === 'ECONNRESET' ||
        err?.message?.includes('socket hang up');

      if (isExpectedIdleClosure) {
        console.info('[Cloud SQL] Idle connection recycled by host.');
        return;
      }
      console.error('Unexpected error on SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();

export const db = drizzle(pool, { schema });
