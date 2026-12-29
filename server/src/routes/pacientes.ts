import { Router } from 'express';
import { db } from '../db.js';

export const pacientesRouter = Router();

const round2 = (v: unknown): number => {
  const num = Number(v);
  return Number.isFinite(num) ? Math.round(num * 100) / 100 : 0;
};

pacientesRouter.get('/medicos', (_req, res) => {
  const rows = db.prepare(`
    SELECT DISTINCT medico
    FROM pacientes
    WHERE activo = 1 AND medico IS NOT NULL AND TRIM(medico) <> ''
    ORDER BY medico ASC
  `).all() as { medico: string }[];
  res.json(rows.map((r) => r.medico));
});

pacientesRouter.get('/gestiones', (_req, res) => {
  const rows = db.prepare(`
    SELECT DISTINCT substr(fecha, 1, 4) AS gestion
    FROM pacientes
    WHERE activo = 1 AND fecha IS NOT NULL AND length(fecha) >= 4
    ORDER BY gestion DESC
  `).all() as { gestion: string }[];
  res.json(rows.map((r) => r.gestion).filter((g) => /^\d{4}$/.test(g)));
});

pacientesRouter.get('/stats', (_req, res) => {
  const hoy = new Date().toISOString().slice(0, 10);
  const totales = db.prepare(`
    SELECT
      COUNT(*) AS totalPacientes,
      SUM(CASE WHEN fecha = ? THEN 1 ELSE 0 END) AS pacientesHoy,
      IFNULL(SUM(cuenta), 0) AS totalIngresos,
      IFNULL(SUM(CASE WHEN fecha = ? THEN cuenta ELSE 0 END), 0) AS ingresosHoy,
      IFNULL(SUM(saldo_medico), 0) AS totalMedicos,
      IFNULL(SUM(saldo_lab), 0) AS totalLab
    FROM pacientes
    WHERE activo = 1
  `).get(hoy, hoy);

  const recientes = db.prepare(`
    SELECT
      p.id, p.codigo, p.nombre, p.apellido, p.apellido_m, p.edad, p.medico, p.fecha, p.cuenta, p.saldo_medico, p.saldo_lab,
      (CASE WHEN o.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_orina,
      (CASE WHEN h.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_hemograma,
      (CASE WHEN q.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_quimica,
      (CASE WHEN s.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_serologia,
      (CASE WHEN hc.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_hcg,
      (CASE WHEN c.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_copros,
      (CASE WHEN m.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_microbiologia,
      (CASE WHEN v.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_varios,
      (CASE WHEN b.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_blanco,
      (CASE WHEN sb.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_sobre
    FROM pacientes p
    LEFT JOIN examen_orina o ON p.id = o.paciente_id
    LEFT JOIN examen_hemograma h ON p.id = h.paciente_id
    LEFT JOIN examen_quimica q ON p.id = q.paciente_id
    LEFT JOIN examen_serologia s ON p.id = s.paciente_id
    LEFT JOIN examen_hcg hc ON p.id = hc.paciente_id
    LEFT JOIN examen_copros c ON p.id = c.paciente_id
    LEFT JOIN examen_microbiologia m ON p.id = m.paciente_id
    LEFT JOIN examen_varios v ON p.id = v.paciente_id
    LEFT JOIN examen_blanco b ON p.id = b.paciente_id
    LEFT JOIN examen_sobre sb ON p.id = sb.paciente_id
    WHERE p.activo = 1
    ORDER BY p.id DESC
    LIMIT 10
  `).all();

  res.json({ totales, recientes });
});

pacientesRouter.get('/', (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const offset = (page - 1) * limit;

  const medico = String(req.query.medico || '').trim();
  const q = String(req.query.q || '').trim();
  const desde = String(req.query.desde || '').trim();
  const hasta = String(req.query.hasta || '').trim();
  const gestion = String(req.query.gestion || '').trim();
  const mes = String(req.query.mes || '').trim();

  const whereParts: string[] = ['p.activo = 1'];
  const params: (string | number)[] = [];

  if (medico && medico !== 'Todos') {
    whereParts.push('p.medico = ?');
    params.push(medico);
  }
  if (q) {
    whereParts.push(`(
      p.nombre LIKE ? OR p.apellido LIKE ? OR p.apellido_m LIKE ?
      OR (p.nombre || ' ' || p.apellido || ' ' || p.apellido_m) LIKE ?
      OR p.codigo LIKE ? OR p.medico LIKE ?
    )`);
    const like = `%${q}%`;
    params.push(like, like, like, like, like, like);
  }
  if (desde || hasta) {
    if (desde) {
      whereParts.push('p.fecha >= ?');
      params.push(desde);
    }
    if (hasta) {
      whereParts.push('p.fecha <= ?');
      params.push(hasta);
    }
  } else if (/^\d{4}$/.test(gestion) && /^(0[1-9]|1[0-2])$/.test(mes)) {
    // Filtro optimizado por índice idx_pacientes_fecha para Gestión + Mes
    whereParts.push('p.fecha >= ? AND p.fecha <= ?');
    params.push(`${gestion}-${mes}-01`, `${gestion}-${mes}-31`);
  } else if (/^\d{4}$/.test(gestion)) {
    // Filtro optimizado por índice idx_pacientes_fecha para Gestión completa
    whereParts.push('p.fecha >= ? AND p.fecha <= ?');
    params.push(`${gestion}-01-01`, `${gestion}-12-31`);
  } else if (/^(0[1-9]|1[0-2])$/.test(mes)) {
    whereParts.push("substr(p.fecha, 6, 2) = ?");
    params.push(mes);
  }

  const whereSql = whereParts.join(' AND ');

  const summary = db.prepare(`
    SELECT
      COUNT(*) AS totalRegistros,
      IFNULL(SUM(p.saldo_medico), 0) AS totalDoctor,
      IFNULL(SUM(p.saldo_lab), 0) AS totalLab,
      IFNULL(SUM(p.cuenta), 0) AS totalGeneral
    FROM pacientes p
    WHERE ${whereSql}
  `).get(...params) as {
    totalRegistros: number;
    totalDoctor: number;
    totalLab: number;
    totalGeneral: number;
  };

  const rows = db.prepare(`
    SELECT
      p.id, p.codigo, p.nombre, p.apellido, p.apellido_m, p.edad, p.telefono,
      p.medico, p.fecha, p.cuenta, p.porcentaje, p.saldo_medico, p.saldo_lab,
      (CASE WHEN o.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_orina,
      (CASE WHEN h.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_hemograma,
      (CASE WHEN q.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_quimica,
      (CASE WHEN s.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_serologia,
      (CASE WHEN hc.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_hcg,
      (CASE WHEN c.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_copros,
      (CASE WHEN m.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_microbiologia,
      (CASE WHEN v.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_varios,
      (CASE WHEN b.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_blanco,
      (CASE WHEN sb.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_sobre
    FROM pacientes p
    LEFT JOIN examen_orina o ON p.id = o.paciente_id
    LEFT JOIN examen_hemograma h ON p.id = h.paciente_id
    LEFT JOIN examen_quimica q ON p.id = q.paciente_id
    LEFT JOIN examen_serologia s ON p.id = s.paciente_id
    LEFT JOIN examen_hcg hc ON p.id = hc.paciente_id
    LEFT JOIN examen_copros c ON p.id = c.paciente_id
    LEFT JOIN examen_microbiologia m ON p.id = m.paciente_id
    LEFT JOIN examen_varios v ON p.id = v.paciente_id
    LEFT JOIN examen_blanco b ON p.id = b.paciente_id
    LEFT JOIN examen_sobre sb ON p.id = sb.paciente_id
    WHERE ${whereSql}
    ORDER BY p.id DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  res.json({
    data: rows,
    pagination: {
      page,
      limit,
      totalRegistros: summary.totalRegistros,
      totalPaginas: Math.max(1, Math.ceil(summary.totalRegistros / limit)),
    },
    totales: {
      totalDoctor: round2(summary.totalDoctor),
      totalLab: round2(summary.totalLab),
      totalGeneral: round2(summary.totalGeneral),
    },
  });
});

pacientesRouter.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const paciente = db.prepare(`
    SELECT
      p.*,
      (CASE WHEN o.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_orina,
      (CASE WHEN h.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_hemograma,
      (CASE WHEN q.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_quimica,
      (CASE WHEN s.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_serologia,
      (CASE WHEN hc.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_hcg,
      (CASE WHEN c.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_copros,
      (CASE WHEN m.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_microbiologia,
      (CASE WHEN v.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_varios,
      (CASE WHEN b.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_blanco,
      (CASE WHEN sb.paciente_id IS NOT NULL THEN 1 ELSE 0 END) AS has_sobre
    FROM pacientes p
    LEFT JOIN examen_orina o ON p.id = o.paciente_id
    LEFT JOIN examen_hemograma h ON p.id = h.paciente_id
    LEFT JOIN examen_quimica q ON p.id = q.paciente_id
    LEFT JOIN examen_serologia s ON p.id = s.paciente_id
    LEFT JOIN examen_hcg hc ON p.id = hc.paciente_id
    LEFT JOIN examen_copros c ON p.id = c.paciente_id
    LEFT JOIN examen_microbiologia m ON p.id = m.paciente_id
    LEFT JOIN examen_varios v ON p.id = v.paciente_id
    LEFT JOIN examen_blanco b ON p.id = b.paciente_id
    LEFT JOIN examen_sobre sb ON p.id = sb.paciente_id
    WHERE p.id = ? AND p.activo = 1
  `).get(id);

  if (!paciente) {
    res.status(404).json({ error: 'Paciente no encontrado' });
    return;
  }
  res.json(paciente);
});

pacientesRouter.post('/', (req, res) => {
  const body = req.body ?? {};
  const nombre = String(body.nombre || '').trim();
  const apellido = String(body.apellido || '').trim();

  if (!nombre || !apellido) {
    res.status(400).json({ error: 'El nombre y el apellido paterno son obligatorios.' });
    return;
  }

  const cuenta = round2(body.cuenta);
  const porcentaje = round2(body.porcentaje);
  const saldo_medico = round2((cuenta * porcentaje) / 100);
  const saldo_lab = round2(cuenta - saldo_medico);
  const fecha = String(body.fecha || new Date().toISOString().slice(0, 10)).trim();

  const result = db.prepare(`
    INSERT INTO pacientes
    (laboratorio_id, codigo, nombre, apellido, apellido_m, edad, telefono, medico, fecha, cuenta, porcentaje, saldo_medico, saldo_lab, activo)
    VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(
    String(body.codigo || '').trim(),
    nombre,
    apellido,
    String(body.apellido_m || '').trim(),
    String(body.edad || '').trim(),
    String(body.telefono || '').trim(),
    String(body.medico || '').trim(),
    fecha,
    cuenta,
    porcentaje,
    saldo_medico,
    saldo_lab
  );

  const created = db.prepare('SELECT * FROM pacientes WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json(created);
});

pacientesRouter.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const body = req.body ?? {};
  const nombre = String(body.nombre || '').trim();
  const apellido = String(body.apellido || '').trim();

  if (!nombre || !apellido) {
    res.status(400).json({ error: 'El nombre y el apellido paterno son obligatorios.' });
    return;
  }

  const cuenta = round2(body.cuenta);
  const porcentaje = round2(body.porcentaje);
  const saldo_medico = round2((cuenta * porcentaje) / 100);
  const saldo_lab = round2(cuenta - saldo_medico);

  const info = db.prepare(`
    UPDATE pacientes
    SET codigo = ?, nombre = ?, apellido = ?, apellido_m = ?, edad = ?, telefono = ?,
        medico = ?, fecha = ?, cuenta = ?, porcentaje = ?, saldo_medico = ?, saldo_lab = ?,
        updated_at = datetime('now', 'localtime')
    WHERE id = ? AND activo = 1
  `).run(
    String(body.codigo || '').trim(),
    nombre,
    apellido,
    String(body.apellido_m || '').trim(),
    String(body.edad || '').trim(),
    String(body.telefono || '').trim(),
    String(body.medico || '').trim(),
    String(body.fecha || new Date().toISOString().slice(0, 10)).trim(),
    cuenta,
    porcentaje,
    saldo_medico,
    saldo_lab,
    id
  );

  if (info.changes === 0) {
    res.status(404).json({ error: 'Paciente no encontrado' });
    return;
  }

  const updated = db.prepare('SELECT * FROM pacientes WHERE id = ?').get(id);
  res.json(updated);
});

pacientesRouter.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare(`
    UPDATE pacientes SET activo = 0, updated_at = datetime('now', 'localtime') WHERE id = ? AND activo = 1
  `).run(id);

  if (info.changes === 0) {
    res.status(404).json({ error: 'Paciente no encontrado' });
    return;
  }
  res.json({ ok: true, id });
});
