import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DATA_DIR = path.resolve(__dirname, '../../data');
export const DB_PATH = path.join(DATA_DIR, 'laboratorio.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

// Optimizaciones de rendimiento e integridad referencial
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA foreign_keys = ON;
  PRAGMA temp_store = MEMORY;
`);

export function initSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS laboratorios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL DEFAULT 'LABORATORIO CLÍNICO "ISRAEL"',
      subtitulo TEXT DEFAULT 'Análisis Clínicos y Bacteriológicos',
      direccion TEXT DEFAULT 'Av. Aroma Nº 383 esq. 25 de Mayo',
      telefonos TEXT DEFAULT 'Telf. 4252474 • Emergencias: 4245537 • Cel. 62608447 / 70374276',
      ciudad TEXT DEFAULT 'Cochabamba - Bolivia',
      papel_ancho_mm REAL NOT NULL DEFAULT 165,
      papel_alto_mm REAL NOT NULL DEFAULT 216,
      orientacion TEXT NOT NULL DEFAULT 'portrait',
      moneda TEXT NOT NULL DEFAULT 'Bs.'
    );

    INSERT INTO laboratorios (id, nombre, subtitulo, direccion, telefonos, ciudad, papel_ancho_mm, papel_alto_mm, orientacion, moneda)
    SELECT 1, 'LABORATORIO CLÍNICO "ISRAEL"', 'Análisis Clínicos y Bacteriológicos', 'Av. Aroma Nº 383 esq. 25 de Mayo', 'Telf. 4252474 • Emergencias: 4245537 • Cel. 62608447 / 70374276', 'Cochabamba - Bolivia', 165, 216, 'portrait', 'Bs.'
    WHERE NOT EXISTS (SELECT 1 FROM laboratorios WHERE id = 1);

    CREATE TABLE IF NOT EXISTS pacientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      laboratorio_id INTEGER NOT NULL DEFAULT 1,
      codigo TEXT DEFAULT '',
      nombre TEXT NOT NULL,
      apellido TEXT NOT NULL,
      apellido_m TEXT DEFAULT '',
      edad TEXT DEFAULT '',
      telefono TEXT DEFAULT '',
      medico TEXT DEFAULT '',
      fecha TEXT NOT NULL,
      cuenta REAL NOT NULL DEFAULT 0,
      porcentaje REAL NOT NULL DEFAULT 0,
      saldo_medico REAL NOT NULL DEFAULT 0,
      saldo_lab REAL NOT NULL DEFAULT 0,
      activo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (laboratorio_id) REFERENCES laboratorios(id)
    );

    CREATE INDEX IF NOT EXISTS idx_pacientes_fecha ON pacientes(fecha);
    CREATE INDEX IF NOT EXISTS idx_pacientes_medico ON pacientes(medico);
    CREATE INDEX IF NOT EXISTS idx_pacientes_nombre ON pacientes(nombre, apellido, apellido_m);
    CREATE INDEX IF NOT EXISTS idx_pacientes_activo ON pacientes(activo, id DESC);

    -- 1. ORINA (Parcial de Orina)
    CREATE TABLE IF NOT EXISTS examen_orina (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL UNIQUE,
      aspecto TEXT DEFAULT '',
      color TEXT DEFAULT '',
      olor TEXT DEFAULT '',
      densidad TEXT DEFAULT '',
      reaccion TEXT DEFAULT '',
      glucosa TEXT DEFAULT '',
      bilirrubina TEXT DEFAULT '',
      cetonas TEXT DEFAULT '',
      sangre TEXT DEFAULT '',
      proteina TEXT DEFAULT '',
      urobilinogeno TEXT DEFAULT '',
      nitrito TEXT DEFAULT '',
      leucocitos_quimico TEXT DEFAULT '',
      eritrocitos TEXT DEFAULT '',
      leucocitos_sedimento TEXT DEFAULT '',
      ced TEXT DEFAULT '',
      celulas_redondas TEXT DEFAULT '',
      flora TEXT DEFAULT '',
      piocitos TEXT DEFAULT '',
      cristales TEXT DEFAULT '',
      cilindros TEXT DEFAULT '',
      embarazo TEXT DEFAULT '',
      otros TEXT DEFAULT '',
      observaciones TEXT DEFAULT '',
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
    );

    -- 2. HEMATOLOGÍA (Hemograma)
    CREATE TABLE IF NOT EXISTS examen_hemograma (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL UNIQUE,
      eritrocitos TEXT DEFAULT '',
      leucocitos TEXT DEFAULT '',
      hemoglobina TEXT DEFAULT '',
      hematocrito TEXT DEFAULT '',
      plaquetas TEXT DEFAULT '',
      reticulocitos TEXT DEFAULT '',
      vcm TEXT DEFAULT '',
      mielocitos TEXT DEFAULT '',
      metamielocitos TEXT DEFAULT '',
      cayados TEXT DEFAULT '',
      segmentados TEXT DEFAULT '',
      linfocitos TEXT DEFAULT '',
      monocitos TEXT DEFAULT '',
      eosinofilos TEXT DEFAULT '',
      basofilos TEXT DEFAULT '',
      ves1 TEXT DEFAULT '',
      ves2 TEXT DEFAULT '',
      ik TEXT DEFAULT '',
      grupo_sanguineo TEXT DEFAULT '',
      factor_rh TEXT DEFAULT '',
      tiempo_sangria TEXT DEFAULT '',
      tiempo_coagulacion TEXT DEFAULT '',
      tiempo_protrombina TEXT DEFAULT '',
      porcentaje_actividad TEXT DEFAULT '',
      aptt TEXT DEFAULT '',
      isi TEXT DEFAULT '',
      inr TEXT DEFAULT '',
      serie_roja TEXT DEFAULT '',
      serie_blanca TEXT DEFAULT '',
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
    );

    -- 3. QUÍMICA SANGUÍNEA (100% de columnas de BD mapeadas correctamente)
    CREATE TABLE IF NOT EXISTS examen_quimica (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL UNIQUE,
      glucosa TEXT DEFAULT '',
      urea TEXT DEFAULT '',
      creatinina TEXT DEFAULT '',
      bun TEXT DEFAULT '',
      acido_urico TEXT DEFAULT '',
      colesterol TEXT DEFAULT '',
      hdl TEXT DEFAULT '',
      ldl TEXT DEFAULT '',
      vldl TEXT DEFAULT '',
      trigliceridos TEXT DEFAULT '',
      bilirrubina_total TEXT DEFAULT '',
      bilirrubina_directa TEXT DEFAULT '',
      bilirrubina_indirecta TEXT DEFAULT '',
      got TEXT DEFAULT '',
      gpt TEXT DEFAULT '',
      fosfatasa_alcalina TEXT DEFAULT '',
      amilasa TEXT DEFAULT '',
      proteinas_totales TEXT DEFAULT '',
      albumina TEXT DEFAULT '',
      globulina TEXT DEFAULT '',
      relacion_ag TEXT DEFAULT '',
      fosfatasa_acida TEXT DEFAULT '',
      fosfatasa_acida_prostatica TEXT DEFAULT '',
      ckmb TEXT DEFAULT '',
      cpk TEXT DEFAULT '',
      hemoglobina_glicosilada TEXT DEFAULT '',
      lipasa TEXT DEFAULT '',
      sodio TEXT DEFAULT '',
      potasio TEXT DEFAULT '',
      cloro TEXT DEFAULT '',
      calcio TEXT DEFAULT '',
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
    );

    -- 4. SEROLOGÍA
    CREATE TABLE IF NOT EXISTS examen_serologia (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL UNIQUE,
      reaccion TEXT DEFAULT '',
      campo11 TEXT DEFAULT '', campo12 TEXT DEFAULT '', campo13 TEXT DEFAULT '', campo14 TEXT DEFAULT '', campo15 TEXT DEFAULT '',
      campo21 TEXT DEFAULT '', campo22 TEXT DEFAULT '', campo23 TEXT DEFAULT '', campo24 TEXT DEFAULT '', campo25 TEXT DEFAULT '',
      campo31 TEXT DEFAULT '', campo32 TEXT DEFAULT '', campo33 TEXT DEFAULT '', campo34 TEXT DEFAULT '', campo35 TEXT DEFAULT '',
      campo41 TEXT DEFAULT '', campo42 TEXT DEFAULT '', campo43 TEXT DEFAULT '', campo44 TEXT DEFAULT '', campo45 TEXT DEFAULT '',
      observaciones TEXT DEFAULT '',
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
    );

    -- 5. HCG (Prueba de Embarazo)
    CREATE TABLE IF NOT EXISTS examen_hcg (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL UNIQUE,
      muestra TEXT DEFAULT '',
      resultado TEXT DEFAULT '',
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
    );

    -- 6. COPROPARASITOLOGÍA
    CREATE TABLE IF NOT EXISTS examen_copros (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL UNIQUE,
      consistencia TEXT DEFAULT '',
      color TEXT DEFAULT '',
      examen_microscopico TEXT DEFAULT '',
      observaciones TEXT DEFAULT '',
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
    );

    -- 7. MICROBIOLOGÍA
    CREATE TABLE IF NOT EXISTS examen_microbiologia (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL UNIQUE,
      muestra TEXT DEFAULT '',
      gram TEXT DEFAULT '',
      m1 TEXT DEFAULT '',
      m2 TEXT DEFAULT '',
      m3 TEXT DEFAULT '',
      cultivo TEXT DEFAULT '',
      colonia TEXT DEFAULT '',
      identificacion TEXT DEFAULT '',
      sensibles TEXT DEFAULT '',
      resistentes TEXT DEFAULT '',
      nota TEXT DEFAULT '',
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
    );

    -- 8. VARIOS
    CREATE TABLE IF NOT EXISTS examen_varios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL UNIQUE,
      muestra TEXT DEFAULT '',
      examen TEXT DEFAULT '',
      datos TEXT DEFAULT '',
      valores_referencia TEXT DEFAULT '',
      resultado_paciente TEXT DEFAULT '',
      otros TEXT DEFAULT '',
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
    );

    -- 9. BLANCO (Formato libre)
    CREATE TABLE IF NOT EXISTS examen_blanco (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL UNIQUE,
      muestra TEXT DEFAULT '',
      examen TEXT DEFAULT '',
      datos TEXT DEFAULT '',
      valores_referencia TEXT DEFAULT '',
      resultado_paciente TEXT DEFAULT '',
      otros TEXT DEFAULT '',
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
    );

    -- 10. SOBRE
    CREATE TABLE IF NOT EXISTS examen_sobre (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      paciente_id INTEGER NOT NULL UNIQUE,
      presente TEXT DEFAULT '',
      paciente_texto TEXT DEFAULT '',
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
    );

    -- Estilos personalizados por campo (color, tamaño de letra, negrita) para los 10 exámenes
    CREATE TABLE IF NOT EXISTS examen_estilos (
      paciente_id INTEGER NOT NULL,
      tipo TEXT NOT NULL,
      estilos_json TEXT NOT NULL DEFAULT '{}',
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      PRIMARY KEY (paciente_id, tipo),
      FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE
    );
  `);

  // Migración incremental segura para bases ya existentes
  const quimCols = db.prepare('PRAGMA table_info(examen_quimica)').all() as { name: string }[];
  if (!quimCols.some((c) => c.name === 'lipasa')) {
    db.exec("ALTER TABLE examen_quimica ADD COLUMN lipasa TEXT DEFAULT ''");
  }
  if (!quimCols.some((c) => c.name === 'vldl')) {
    db.exec("ALTER TABLE examen_quimica ADD COLUMN vldl TEXT DEFAULT ''");
  }
}

initSchema();
