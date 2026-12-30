import fs from 'node:fs';
import path from 'node:path';
import { db, DATA_DIR } from '../db.js';

export const BACKUPS_DIR = path.join(DATA_DIR, 'backups');
fs.mkdirSync(BACKUPS_DIR, { recursive: true });

export interface BackupInfo {
  filename: string;
  sizeBytes: number;
  createdAt: string;
  type: 'mensual' | 'manual' | 'seguridad';
}

const DATA_TABLES = [
  'laboratorios',
  'pacientes',
  'examen_orina',
  'examen_hemograma',
  'examen_quimica',
  'examen_serologia',
  'examen_hcg',
  'examen_copros',
  'examen_microbiologia',
  'examen_varios',
  'examen_blanco',
  'examen_sobre',
  'examen_estilos',
] as const;

function sanitizeFilename(name: string): string {
  const base = path.basename(name);
  if (!/^[a-zA-Z0-9._-]+\.db$/.test(base)) {
    throw new Error('Nombre de archivo de respaldo no válido.');
  }
  return base;
}

function escapeSqlPath(filePath: string): string {
  return filePath.replace(/'/g, "''");
}

function isValidSqliteBuffer(buf: Buffer): boolean {
  return buf.length >= 16 && buf.subarray(0, 16).toString('utf8') === 'SQLite format 3\0';
}

export function createBackup(prefix: 'mensual' | 'manual' | 'seguridad' = 'manual', customName?: string): BackupInfo {
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;

  const filename = sanitizeFilename(customName ?? `backup-${prefix}-${stamp}.db`);
  const targetPath = path.join(BACKUPS_DIR, filename);

  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }

  // VACUUM INTO genera una copia atómica, compactada y 100% consistente aunque SQLite esté en modo WAL
  db.exec(`VACUUM INTO '${escapeSqlPath(targetPath)}'`);

  const stat = fs.statSync(targetPath);
  return {
    filename,
    sizeBytes: stat.size,
    createdAt: stat.mtime.toISOString(),
    type: prefix,
  };
}

export function ensureMonthlyBackup(): BackupInfo | null {
  const now = new Date();
  const yyyyMm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthlyFilename = `backup-mensual-${yyyyMm}.db`;
  const targetPath = path.join(BACKUPS_DIR, monthlyFilename);

  if (fs.existsSync(targetPath)) {
    return null;
  }

  const created = createBackup('mensual', monthlyFilename);
  console.log(`💾 Backup mensual automático creado: ${created.filename} (${Math.round(created.sizeBytes / 1024)} KB)`);
  return created;
}

export function listBackups(): BackupInfo[] {
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
  const files = fs.readdirSync(BACKUPS_DIR).filter((f) => f.endsWith('.db'));

  return files
    .map((filename) => {
      const full = path.join(BACKUPS_DIR, filename);
      const stat = fs.statSync(full);
      const type: BackupInfo['type'] = filename.includes('mensual')
        ? 'mensual'
        : filename.includes('seguridad')
          ? 'seguridad'
          : 'manual';
      return {
        filename,
        sizeBytes: stat.size,
        createdAt: stat.mtime.toISOString(),
        type,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getBackupPath(filename: string): string {
  const safe = sanitizeFilename(filename);
  const full = path.join(BACKUPS_DIR, safe);
  if (!fs.existsSync(full)) {
    throw new Error('Archivo de respaldo no encontrado.');
  }
  return full;
}

export function saveUploadedBackup(originalName: string, buffer: Buffer): BackupInfo {
  if (!isValidSqliteBuffer(buffer)) {
    throw new Error('El archivo subido no es una base de datos SQLite válida.');
  }
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
  const cleanBase = originalName.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.db$/i, '');
  const filename = sanitizeFilename(`backup-manual-${cleanBase || 'externo'}-${stamp}.db`);
  const targetPath = path.join(BACKUPS_DIR, filename);

  fs.writeFileSync(targetPath, buffer);
  const stat = fs.statSync(targetPath);
  return {
    filename,
    sizeBytes: stat.size,
    createdAt: stat.mtime.toISOString(),
    type: 'manual',
  };
}

export function restoreBackup(filename: string): { restoredFrom: string; safetyBackup: string; pacientesCount: number } {
  const sourcePath = getBackupPath(filename);

  // Validar cabecera SQLite antes de tocar la BD activa
  const headerBuf = Buffer.alloc(16);
  const fd = fs.openSync(sourcePath, 'r');
  try {
    fs.readSync(fd, headerBuf, 0, 16, 0);
  } finally {
    fs.closeSync(fd);
  }
  if (!isValidSqliteBuffer(headerBuf)) {
    throw new Error('El archivo seleccionado no es una base de datos SQLite válida.');
  }

  // 1. Crear respaldo de seguridad automático antes de restaurar
  const safety = createBackup('seguridad');

  // 2. Restauración en caliente mediante ATTACH DATABASE (sin bloqueos de archivo en Windows)
  db.exec(`ATTACH DATABASE '${escapeSqlPath(sourcePath)}' AS restore_src`);
  db.exec('PRAGMA foreign_keys = OFF');
  db.exec('BEGIN TRANSACTION');
  try {
    const srcTables = new Set(
      (
        db.prepare("SELECT name FROM restore_src.sqlite_master WHERE type='table'").all() as { name: string }[]
      ).map((r) => r.name)
    );

    if (!srcTables.has('pacientes')) {
      throw new Error('El archivo no contiene la tabla "pacientes" del sistema.');
    }

    // Borrar en orden inverso para respetar dependencias
    for (const table of [...DATA_TABLES].reverse()) {
      db.exec(`DELETE FROM main.${table}`);
    }

    // Copiar solo las columnas en común entre el backup y el esquema actual (tolerante a futuras versiones)
    for (const table of DATA_TABLES) {
      if (!srcTables.has(table)) continue;
      const destCols = (db.prepare(`PRAGMA main.table_info(${table})`).all() as { name: string }[]).map((c) => c.name);
      const srcCols = new Set(
        (db.prepare(`PRAGMA restore_src.table_info(${table})`).all() as { name: string }[]).map((c) => c.name)
      );
      const common = destCols.filter((c) => srcCols.has(c));
      if (common.length === 0) continue;
      const colsSql = common.join(', ');
      db.exec(`INSERT INTO main.${table} (${colsSql}) SELECT ${colsSql} FROM restore_src.${table}`);
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  } finally {
    db.exec('PRAGMA foreign_keys = ON');
    db.exec('DETACH DATABASE restore_src');
  }

  const countRow = db.prepare('SELECT COUNT(*) AS c FROM pacientes WHERE activo = 1').get() as { c: number };
  return {
    restoredFrom: filename,
    safetyBackup: safety.filename,
    pacientesCount: countRow.c,
  };
}
