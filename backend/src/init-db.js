// Crea la base (si se puede) y carga las tablas de schema.sql
import pg from 'pg';
import { readFile } from 'node:fs/promises';
import { config } from './config.js';
import { datosConexion } from './db.js';

if (!/^[A-Za-z0-9_]+$/.test(config.db.name)) {
  console.error('DB_NAME solo puede tener letras, números y guion bajo.');
  process.exit(1);
}

const schema = await readFile(new URL('../schema.sql', import.meta.url), 'utf8');

const conn = new pg.Client({ ...datosConexion(), database: config.db.name });
await conn.connect();
await conn.query(schema);
await conn.end();

console.log(`Listo: base "${config.db.name}" con sus tablas y servicios iniciales.`);
