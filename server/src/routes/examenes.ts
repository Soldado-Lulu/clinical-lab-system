import { Router } from 'express';
import { db } from '../db.js';

export const examenesRouter = Router();

const EXAM_TABLES: Record<string, { table: string; columns: string[] }> = {
  orina: {
    table: 'examen_orina',
    columns: [
      'aspecto', 'color', 'olor', 'densidad', 'reaccion',
      'glucosa', 'bilirrubina', 'cetonas', 'sangre', 'proteina', 'urobilinogeno', 'nitrito',
      'leucocitos_quimico', 'eritrocitos', 'leucocitos_sedimento', 'ced', 'celulas_redondas',
      'flora', 'piocitos', 'cristales', 'cilindros', 'embarazo', 'otros', 'observaciones',
    ],
  },
  hemograma: {
    table: 'examen_hemograma',
    columns: [
      'eritrocitos', 'leucocitos', 'hemoglobina', 'hematocrito', 'plaquetas', 'reticulocitos', 'vcm',
      'mielocitos', 'metamielocitos', 'cayados', 'segmentados', 'linfocitos', 'monocitos', 'eosinofilos', 'basofilos',
      'ves1', 'ves2', 'ik', 'grupo_sanguineo', 'factor_rh',
      'tiempo_sangria', 'tiempo_coagulacion', 'tiempo_protrombina', 'porcentaje_actividad', 'aptt', 'isi', 'inr',
      'serie_roja', 'serie_blanca',
    ],
  },
  quimica: {
    table: 'examen_quimica',
    columns: [
      'glucosa', 'urea', 'creatinina', 'bun', 'acido_urico',
      'colesterol', 'hdl', 'ldl', 'vldl', 'trigliceridos',
      'bilirrubina_total', 'bilirrubina_directa', 'bilirrubina_indirecta',
      'got', 'gpt', 'fosfatasa_alcalina', 'amilasa',
      'proteinas_totales', 'albumina', 'globulina', 'relacion_ag',
      'fosfatasa_acida', 'fosfatasa_acida_prostatica',
      'ckmb', 'cpk', 'hemoglobina_glicosilada', 'lipasa',
      'sodio', 'potasio', 'cloro', 'calcio',
    ],
  },
  serologia: {
    table: 'examen_serologia',
    columns: [
      'reaccion',
      'campo11', 'campo12', 'campo13', 'campo14', 'campo15',
      'campo21', 'campo22', 'campo23', 'campo24', 'campo25',
      'campo31', 'campo32', 'campo33', 'campo34', 'campo35',
      'campo41', 'campo42', 'campo43', 'campo44', 'campo45',
      'observaciones',
    ],
  },
  hcg: {
    table: 'examen_hcg',
    columns: ['muestra', 'resultado'],
  },
  copros: {
    table: 'examen_copros',
    columns: ['consistencia', 'color', 'examen_microscopico', 'observaciones'],
  },
  microbiologia: {
    table: 'examen_microbiologia',
    columns: ['muestra', 'gram', 'm1', 'm2', 'm3', 'cultivo', 'colonia', 'identificacion', 'sensibles', 'resistentes', 'nota'],
  },
  varios: {
    table: 'examen_varios',
    columns: ['muestra', 'examen', 'datos', 'valores_referencia', 'resultado_paciente', 'otros'],
  },
  blanco: {
    table: 'examen_blanco',
    columns: ['muestra', 'examen', 'datos', 'valores_referencia', 'resultado_paciente', 'otros'],
  },
  sobre: {
    table: 'examen_sobre',
    columns: ['presente', 'paciente_texto'],
  },
};

examenesRouter.get('/:tipo/historial', (req, res) => {
  const { tipo } = req.params;
  const spec = EXAM_TABLES[tipo];
  if (!spec) {
    res.status(400).json({ error: `Tipo de examen no válido: ${tipo}` });
    return;
  }

  const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 100));
  const rows = db.prepare(`
    SELECT p.id, p.codigo, p.nombre, p.apellido, p.apellido_m, p.fecha, p.medico
    FROM ${spec.table} e
    JOIN pacientes p ON p.id = e.paciente_id
    WHERE p.activo = 1
    ORDER BY p.id DESC
    LIMIT ?
  `).all(limit);

  res.json(rows);
});

examenesRouter.get('/:tipo/:pacienteId', (req, res) => {
  const { tipo, pacienteId } = req.params;
  const spec = EXAM_TABLES[tipo];
  if (!spec) {
    res.status(400).json({ error: `Tipo de examen no válido: ${tipo}` });
    return;
  }

  const pid = Number(pacienteId);
  const row = db.prepare(`SELECT * FROM ${spec.table} WHERE paciente_id = ?`).get(pid) as Record<string, unknown> | undefined;
  const styleRow = db
    .prepare('SELECT estilos_json FROM examen_estilos WHERE paciente_id = ? AND tipo = ?')
    .get(pid, tipo) as { estilos_json: string } | undefined;

  if (!row && !styleRow) {
    res.json(null);
    return;
  }

  res.json({
    ...(row ?? {}),
    _estilos: styleRow?.estilos_json ?? '{}',
  });
});

examenesRouter.put('/:tipo/:pacienteId', (req, res) => {
  const { tipo, pacienteId } = req.params;
  const spec = EXAM_TABLES[tipo];
  if (!spec) {
    res.status(400).json({ error: `Tipo de examen no válido: ${tipo}` });
    return;
  }

  const pid = Number(pacienteId);
  const paciente = db.prepare('SELECT id FROM pacientes WHERE id = ? AND activo = 1').get(pid);
  if (!paciente) {
    res.status(404).json({ error: 'Paciente no encontrado' });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const values = spec.columns.map((col) => {
    const val = body[col];
    return val === null || val === undefined ? '' : String(val);
  });

  const colsSql = ['paciente_id', ...spec.columns].join(', ');
  const placeholders = ['?', ...spec.columns.map(() => '?')].join(', ');
  const updateSql = spec.columns.map((col) => `${col} = excluded.${col}`).join(', ');

  db.prepare(`
    INSERT INTO ${spec.table} (${colsSql})
    VALUES (${placeholders})
    ON CONFLICT(paciente_id) DO UPDATE SET
      ${updateSql},
      updated_at = datetime('now', 'localtime')
  `).run(pid, ...values);

  if (typeof body._estilos === 'string') {
    db.prepare(`
      INSERT INTO examen_estilos (paciente_id, tipo, estilos_json)
      VALUES (?, ?, ?)
      ON CONFLICT(paciente_id, tipo) DO UPDATE SET
        estilos_json = excluded.estilos_json,
        updated_at = datetime('now', 'localtime')
    `).run(pid, tipo, body._estilos);
  }

  const saved = db.prepare(`SELECT * FROM ${spec.table} WHERE paciente_id = ?`).get(pid) as Record<string, unknown> | undefined;
  const styleRow = db
    .prepare('SELECT estilos_json FROM examen_estilos WHERE paciente_id = ? AND tipo = ?')
    .get(pid, tipo) as { estilos_json: string } | undefined;

  res.json({
    ...(saved ?? {}),
    _estilos: styleRow?.estilos_json ?? '{}',
  });
});
