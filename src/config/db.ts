import mysql from 'mysql2/promise';
import { env } from './env';

const fs = require('fs');

const sslOpts: any = {};
if (env.sslCa) {
  sslOpts.ca = fs.readFileSync(env.sslCa);
} else {
  sslOpts.rejectUnauthorized = false;
}

const pool = mysql.createPool({
  host: env.dbHost,
  port: env.dbPort,
  user: env.dbUser,
  password: env.dbPassword,
  database: env.dbName,
  ssl: env.dbSsl ? sslOpts : undefined,
  decimalNumbers: true,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function query<T = any>(
  sql: string,
  params: any[] = []
): Promise<[T[], any[]]> {
  const [rows] = await pool.query(sql, params);
  return [rows as T[], []];
}

export async function execute<T = any>(
  sql: string,
  params: any[] = []
): Promise<T & { insertId?: number; affectedRows?: number }> {
  const [result] = await pool.execute(sql, params);
  return result as any;
}

export async function transaction<T>(
  fn: (conn: mysql.PoolConnection) => Promise<T>
): Promise<T> {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export default pool;
