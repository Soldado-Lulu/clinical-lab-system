import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db, initSchema } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CANDIDATE_PATHS = [
  process.argv[2],
  process.env.LEGACY_DB_PATH,
  path.resolve(__dirname, '../../../BDLaboratorio (1).db'),
  path.resolve(__dirname, '../../../prueba/prueba/prueba/BDLaboratorio.db'),
].filter((p): p is string => Boolean(p));

const RESOLVED_LEGACY_DB_PATH = CANDIDATE_PATHS.find((p) => fs.existsSync(p));
if (!RESOLVED_LEGACY_DB_PATH) {
  console.error('❌ No se encontró ninguna base de datos origen:', CANDIDATE_PATHS);
  process.exit(1);
}
const LEGACY_DB_PATH: string = RESOLVED_LEGACY_DB_PATH;

const s = (v: unknown): string => (v === null || v === undefined ? '' : String(v).trim());
const n = (v: unknown): number => {
  const parsed = Number(v);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) / 100 : 0;
};

function runMigration() {
  console.log('Iniciando migración desde:', LEGACY_DB_PATH);
  initSchema();

  const legacy = new DatabaseSync(LEGACY_DB_PATH, { readOnly: true });

  db.exec('BEGIN TRANSACTION');
  try {
    // Limpiar tablas destino para garantizar sincronización exacta con la BD actualizada
    db.exec(`
      DELETE FROM examen_orina;
      DELETE FROM examen_hemograma;
      DELETE FROM examen_quimica;
      DELETE FROM examen_serologia;
      DELETE FROM examen_hcg;
      DELETE FROM examen_copros;
      DELETE FROM examen_microbiologia;
      DELETE FROM examen_varios;
      DELETE FROM examen_blanco;
      DELETE FROM examen_sobre;
      DELETE FROM pacientes;
    `);

    // 1. Pacientes
    const pacientes = legacy.prepare('SELECT * FROM Paciente ORDER BY IdPaciente ASC').all() as Record<string, unknown>[];
    const insertPaciente = db.prepare(`
      INSERT OR REPLACE INTO pacientes
      (id, laboratorio_id, codigo, nombre, apellido, apellido_m, edad, telefono, medico, fecha, cuenta, porcentaje, saldo_medico, saldo_lab, activo)
      VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    const validIds = new Set<number>();
    for (const p of pacientes) {
      const id = Number(p.IdPaciente);
      validIds.add(id);
      insertPaciente.run(
        id,
        s(p.Codigo),
        s(p.Nombre),
        s(p.Apellido),
        s(p.ApellidoM),
        s(p.Edad),
        s(p.Telefono),
        s(p.Medico),
        s(p.Fecha),
        n(p.Cuenta),
        n(p.Porcentaje),
        n(p.SaldoMedico),
        n(p.SaldoLab)
      );
    }
    console.log(`✔ Pacientes migrados: ${pacientes.length}`);

    // 2. Orina
    const orinas = legacy.prepare('SELECT * FROM Orina ORDER BY Id ASC').all() as Record<string, unknown>[];
    const insOrina = db.prepare(`
      INSERT OR REPLACE INTO examen_orina
      (paciente_id, aspecto, color, olor, densidad, reaccion, glucosa, bilirrubina, cetonas, sangre, proteina, urobilinogeno, nitrito,
       leucocitos_quimico, eritrocitos, leucocitos_sedimento, ced, celulas_redondas, flora, piocitos, cristales, cilindros, embarazo, otros, observaciones)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    let cOrina = 0;
    for (const r of orinas) {
      const pid = Number(r.IdPaciente);
      if (!validIds.has(pid)) continue;
      // Mapeo 100% verificado contra Orina.Designer.cs y capturas reales:
      // Cristale -> flora | Cilindro -> piocitos | Embarazo -> cristales | Otros -> cilindros
      // Observaciones -> embarazo | Flora -> otros | Piocito -> observaciones
      insOrina.run(
        pid, s(r.Aspecto), s(r.Color), s(r.Olor), s(r.Densidad), s(r.Reaccion),
        s(r.Glucosa), s(r.Bilirrubina), s(r.Cetonas), s(r.Sangre), s(r.Proteina),
        s(r.Urobiliogeno), s(r.Nitrito), s(r.Leucocito1), s(r.Eritrocito), s(r.Leucocito2),
        s(r.CED), s(r.Redonda),
        s(r.Cristale),      // flora
        s(r.Cilindro),      // piocitos
        s(r.Embarazo),      // cristales
        s(r.Otros),         // cilindros
        s(r.Observaciones), // embarazo
        s(r.Flora),         // otros
        s(r.Piocito)        // observaciones
      );
      cOrina++;
    }
    console.log(`✔ Orina migrados: ${cOrina}`);

    // 3. Hematologia
    const hemos = legacy.prepare('SELECT * FROM Hematologia ORDER BY IdHemograma ASC').all() as Record<string, unknown>[];
    const insHemo = db.prepare(`
      INSERT OR REPLACE INTO examen_hemograma
      (paciente_id, eritrocitos, leucocitos, hemoglobina, hematocrito, plaquetas, reticulocitos, vcm,
       mielocitos, metamielocitos, cayados, segmentados, linfocitos, monocitos, eosinofilos, basofilos,
       ves1, ves2, ik, grupo_sanguineo, factor_rh, tiempo_sangria, tiempo_coagulacion, tiempo_protrombina,
       porcentaje_actividad, aptt, isi, inr, serie_roja, serie_blanca)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    let cHemo = 0;
    for (const r of hemos) {
      const pid = Number(r.IdPaciente);
      if (!validIds.has(pid)) continue;
      // Mapeo 100% exacto verificado contra las coordenadas visuales de Hemograma.Designer.cs:
      // Fórmula Leucocitaria:
      //   GrupoSanguineo -> mielocitos | Factor -> metamielocitos | Mielocitos -> cayados
      //   Melamielocitos -> segmentados | Cayados -> linfocitos | Segmentados -> monocitos
      //   Linfocitos -> eosinofilos | Monocitos -> basofilos
      // VCM / VES / Grupo y Factor:
      //   Eosinofilos -> vcm | Basofilos -> ves1 | Vcm -> ves2 | VES1 -> ik
      //   VES2 -> grupo_sanguineo | Ik -> factor_rh
      // Coagulograma y Series:
      //   Inr -> tiempo_protrombina | TiempoProtrombina -> porcentaje_actividad
      //   SerieRoja -> inr | SerieBlanca -> isi
      //   Isi -> serie_roja | PorcentajeActividad -> serie_blanca
      insHemo.run(
        pid,
        s(r.Eritrocitos),          // eritrocitos
        s(r.Leucocitos),           // leucocitos
        s(r.Hemoglobina),          // hemoglobina
        s(r.Hematocrito),          // hematocrito
        s(r.Plaquetas),            // plaquetas
        s(r.Reticulocitos),        // reticulocitos
        s(r.Eosinofilos),          // vcm
        s(r.GrupoSanguineo),       // mielocitos
        s(r.Factor),               // metamielocitos
        s(r.Mielocitos),           // cayados
        s(r.Melamielocitos),       // segmentados
        s(r.Cayados),              // linfocitos
        s(r.Segmentados),          // monocitos
        s(r.Linfocitos),           // eosinofilos
        s(r.Monocitos),            // basofilos
        s(r.Basofilos),            // ves1
        s(r.Vcm),                  // ves2
        s(r.VES1),                 // ik
        s(r.VES2),                 // grupo_sanguineo
        s(r.Ik),                   // factor_rh
        s(r.TiempoSangria),        // tiempo_sangria
        s(r.TiempoCoagulacion),    // tiempo_coagulacion
        s(r.Inr),                  // tiempo_protrombina
        s(r.TiempoProtrombina),    // porcentaje_actividad
        s(r.Aptt),                 // aptt
        s(r.SerieBlanca),          // isi
        s(r.SerieRoja),            // inr
        s(r.Isi),                  // serie_roja
        s(r.PorcentajeActividad)   // serie_blanca
      );
      cHemo++;
    }
    console.log(`✔ Hematología migrados: ${cHemo}`);

    // 4. Quimica (mapeo 100% verificado contra Quimica.Designer.cs y registros reales)
    const quimicas = legacy.prepare('SELECT * FROM Quimica ORDER BY IdQuimica ASC').all() as Record<string, unknown>[];
    const insQuim = db.prepare(`
      INSERT OR REPLACE INTO examen_quimica
      (paciente_id, glucosa, urea, creatinina, bun, acido_urico, colesterol, hdl, ldl, vldl, trigliceridos,
       bilirrubina_total, bilirrubina_directa, bilirrubina_indirecta, got, gpt, fosfatasa_alcalina, amilasa,
       proteinas_totales, albumina, globulina, relacion_ag, fosfatasa_acida, fosfatasa_acida_prostatica,
       ckmb, cpk, hemoglobina_glicosilada, lipasa, sodio, potasio, cloro, calcio)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    let cQuim = 0;
    for (const r of quimicas) {
      const pid = Number(r.IdPaciente);
      if (!validIds.has(pid)) continue;
      insQuim.run(
        pid,
        s(r.Glucosa),                   // glucosa
        s(r.Urea),                      // urea
        s(r.Creatina),                  // creatinina
        s(r.BUN),                       // bun
        s(r.Proteina),                  // acido_urico (UI: Ac. Urico -> Proteina)
        s(r.Urico),                     // colesterol (UI: Colesterol Total -> Urico)
        s(r.Bilirrubina),               // hdl (UI: HDL -> Bilirrubina)
        s(r.Directa),                   // ldl (UI: LDL -> Directa)
        s(r.Amilasa),                   // vldl (UI: VLDL - C -> Amilasa)
        s(r.Triglicerido),              // trigliceridos
        s(r.Albumina),                  // bilirrubina_total (UI: Bilirrubina T -> Albumina)
        s(r.Globulina),                 // bilirrubina_directa (UI: Directa -> Globulina)
        s(r.Indirecta),                 // bilirrubina_indirecta
        s(r.GOT),                       // got
        s(r.GPT),                       // gpt
        s(r.FosfatasaAlcalina),         // fosfatasa_alcalina
        s(r.CKMB),                      // amilasa (UI: Amilasa -> CKMB)
        s(r.CPK),                       // proteinas_totales (UI: Proteinas Totales -> CPK)
        s(r.Colesterol),                // albumina (UI: Albumina -> Colesterol)
        '',                             // globulina
        s(r.LDL),                       // relacion_ag (UI: Relación A/G -> LDL)
        s(r.FofatasaAcida),             // fosfatasa_acida
        s(r.FosfatasaAcidaProtastica),  // fosfatasa_acida_prostatica
        '',                             // ckmb
        '',                             // cpk
        s(r.Hemogloblina),              // hemoglobina_glicosilada
        '',                             // lipasa
        s(r.Sodio),                     // sodio
        s(r.Potasio),                   // potasio
        s(r.Cloro),                     // cloro
        s(r.Calcio)                     // calcio
      );
      cQuim++;
    }
    console.log(`✔ Química migrados: ${cQuim}`);

    // 5. Serologia (matriz 4x5 reordenada según coordenadas exactas de Serologia.Designer.cs)
    const seros = legacy.prepare('SELECT * FROM Serologia ORDER BY IdSerologia ASC').all() as Record<string, unknown>[];
    const insSero = db.prepare(`
      INSERT OR REPLACE INTO examen_serologia
      (paciente_id, reaccion,
       campo11, campo12, campo13, campo14, campo15,
       campo21, campo22, campo23, campo24, campo25,
       campo31, campo32, campo33, campo34, campo35,
       campo41, campo42, campo43, campo44, campo45, observaciones)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    let cSero = 0;
    for (const r of seros) {
      const pid = Number(r.IdPaciente);
      if (!validIds.has(pid)) continue;
      insSero.run(
        pid, s(r.Reaccion),
        // Fila 1 (Typhi O): 1:20, 1:40, 1:80, 1:160, 1:320
        s(r.Campo11), s(r.Campo21), s(r.Campo31), s(r.Campo41), s(r.Campo12),
        // Fila 2 (Typhi H): 1:20, 1:40, 1:80, 1:160, 1:320
        s(r.Campo22), s(r.Campo32), s(r.Campo42), s(r.Campo13), s(r.Campo23),
        // Fila 3 (Paratyphi A): 1:20, 1:40, 1:80, 1:160, 1:320
        s(r.Campo33), s(r.Campo43), s(r.Campo14), s(r.Campo24), s(r.Campo34),
        // Fila 4 (Paratyphi B): 1:20, 1:40, 1:80, 1:160, 1:320
        s(r.Campo44), s(r.Campo15), s(r.Campo25), s(r.Campo35), s(r.Campo45),
        s(r.Observaciones)
      );
      cSero++;
    }
    console.log(`✔ Serología migrados: ${cSero}`);

    // 6. HCG
    const hcgs = legacy.prepare('SELECT * FROM HCG ORDER BY Id ASC').all() as Record<string, unknown>[];
    const insHcg = db.prepare('INSERT OR REPLACE INTO examen_hcg (paciente_id, muestra, resultado) VALUES (?, ?, ?)');
    let cHcg = 0;
    for (const r of hcgs) {
      const pid = Number(r.IdPaciente);
      if (!validIds.has(pid)) continue;
      insHcg.run(pid, s(r.Muestra), s(r.Resultado));
      cHcg++;
    }
    console.log(`✔ HCG migrados: ${cHcg}`);

    // 7. Copros (Color y Consistencia estaban intercambiados en Copros.Designer.cs)
    const copros = legacy.prepare('SELECT * FROM Copros ORDER BY Id ASC').all() as Record<string, unknown>[];
    const insCopros = db.prepare('INSERT OR REPLACE INTO examen_copros (paciente_id, consistencia, color, examen_microscopico, observaciones) VALUES (?, ?, ?, ?, ?)');
    let cCopros = 0;
    for (const r of copros) {
      const pid = Number(r.IdPaciente);
      if (!validIds.has(pid)) continue;
      insCopros.run(pid, s(r.Color), s(r.Consistencia), s(r.ExamenM), s(r.Observaciones));
      cCopros++;
    }
    console.log(`✔ Copros migrados: ${cCopros}`);

    // 8. Microbiologia (Gram->muestra, Muestra->gram, Cultivo->m1, M1->m2, M2->m3, M3->cultivo)
    const micros = legacy.prepare('SELECT * FROM Microbiologia ORDER BY IdMicrobiologia ASC').all() as Record<string, unknown>[];
    const insMicro = db.prepare(`
      INSERT OR REPLACE INTO examen_microbiologia
      (paciente_id, muestra, gram, m1, m2, m3, cultivo, colonia, identificacion, sensibles, resistentes, nota)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    let cMicro = 0;
    for (const r of micros) {
      const pid = Number(r.IdPaciente);
      if (!validIds.has(pid)) continue;
      insMicro.run(
        pid,
        s(r.Gram),           // muestra
        s(r.Muestra),        // gram
        s(r.Cultivo),        // m1 (1ra Muestra)
        s(r.M1),             // m2 (2da Muestra)
        s(r.M2),             // m3 (3ra Muestra)
        s(r.M3),             // cultivo
        s(r.Colonia),
        s(r.Identificacion),
        s(r.Sensible),
        s(r.Resistentes),
        s(r.Nota)
      );
      cMicro++;
    }
    console.log(`✔ Microbiología migrados: ${cMicro}`);

    // 9. Varios
    const varios = legacy.prepare('SELECT * FROM Varios ORDER BY IdVarios ASC').all() as Record<string, unknown>[];
    const insVarios = db.prepare(`
      INSERT OR REPLACE INTO examen_varios
      (paciente_id, muestra, examen, datos, valores_referencia, resultado_paciente, otros)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    let cVarios = 0;
    for (const r of varios) {
      const pid = Number(r.IdPaciente);
      if (!validIds.has(pid)) continue;
      insVarios.run(pid, s(r.Muestra), s(r.Examen), s(r.Datos), s(r.Valores), s(r.Paciente), s(r.Otros));
      cVarios++;
    }
    console.log(`✔ Varios migrados: ${cVarios}`);

    // 10. Blanco
    const blancos = legacy.prepare('SELECT * FROM Blanco ORDER BY Id ASC').all() as Record<string, unknown>[];
    const insBlanco = db.prepare(`
      INSERT OR REPLACE INTO examen_blanco
      (paciente_id, muestra, examen, datos, valores_referencia, resultado_paciente, otros)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    let cBlanco = 0;
    for (const r of blancos) {
      const pid = Number(r.IdPaciente);
      if (!validIds.has(pid)) continue;
      insBlanco.run(pid, s(r.Muestra), s(r.Examen), s(r.Datos), s(r.Valores), s(r.Paciente), s(r.Otros));
      cBlanco++;
    }
    console.log(`✔ Blanco migrados: ${cBlanco}`);

    // 11. Sobre
    const sobres = legacy.prepare('SELECT * FROM Sobre ORDER BY IdSobre ASC').all() as Record<string, unknown>[];
    const insSobre = db.prepare('INSERT OR REPLACE INTO examen_sobre (paciente_id, presente, paciente_texto) VALUES (?, ?, ?)');
    let cSobre = 0;
    for (const r of sobres) {
      const pid = Number(r.IdPaciente);
      if (!validIds.has(pid)) continue;
      insSobre.run(pid, s(r.Presente), s(r.Paciente));
      cSobre++;
    }
    console.log(`✔ Sobre migrados: ${cSobre}`);

    db.exec('COMMIT');
    console.log('\n✅ Migración completada con éxito. Base original intacta.');
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('❌ Error durante la migración:', err);
    process.exit(1);
  } finally {
    legacy.close();
  }
}

runMigration();
