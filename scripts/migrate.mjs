// Applies db/schema.sql to DATABASE_URL. Safe to run repeatedly.
import { readFile } from 'node:fs/promises';
import postgres from 'postgres';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}

const sql = postgres(url, { ssl: /localhost|127\.0\.0\.1/.test(url) ? false : 'require', max: 1 });
const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');

try {
  await sql.unsafe(schema);
  console.log('Schema applied.');
} finally {
  await sql.end();
}
