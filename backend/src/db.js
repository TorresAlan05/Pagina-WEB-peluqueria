import pg from 'pg';
import { readFileSync } from 'node:fs';
import { config } from './config.js';

/** Opciones SSL para mysql2, o undefined si DB_SSL no está activado. */
export function opcionesSsl() {
  if (!config.db.ssl) return undefined;

  let ca = config.db.sslCa;
  if (!ca && config.db.sslCaFile) {
    try {
      ca = readFileSync(config.db.sslCaFile, 'utf8');
    } catch {
      throw new Error(
        `No se encontró el certificado CA en "${config.db.sslCaFile}". ` +
        'En Vercel no hay archivos locales: borrá DB_SSL_CA_FILE y pegá el contenido del ca.pem en DB_SSL_CA.'
      );
    }
  }
  if (ca) return { ca, rejectUnauthorized: true };

  console.warn('DB_SSL activo sin certificado CA (DB_SSL_CA / DB_SSL_CA_FILE): la conexión va cifrada pero no se verifica el servidor.');
  return { rejectUnauthorized: false };
}

/** Datos de conexión comunes (sin elegir base), usados por el pool y por init-db. */
export function datosConexion() {
  return {
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    ssl: opcionesSsl()
  };
}

// DATE llega como texto ("2026-10-21"), igual que antes con MySQL
pg.types.setTypeParser(1082, (v) => v);

export function crearPool() {
  const pool = new pg.Pool({ ...datosConexion(), database: config.db.name, max: config.db.poolSize });
  return {
    async query(sql, params = []) {
      let n = 0;
      const texto = sql.replace(/\?/g, () => `$${++n}`);
      try {
        const res = await pool.query(texto, params);
        const filas = res.rows;
        filas.insertId = filas[0]?.id;
        filas.affectedRows = res.rowCount;
        return [filas];
      } catch (e) {
        if (e.code === '23505') e.code = 'ER_DUP_ENTRY';
        if (e.code === '23503') e.code = 'ER_ROW_IS_REFERENCED_2';
        throw e;
      }
    }
  };
}
