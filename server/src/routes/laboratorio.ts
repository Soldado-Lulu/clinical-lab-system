import { Router } from 'express';
import { db } from '../db.js';

export const laboratorioRouter = Router();

laboratorioRouter.get('/', (_req, res) => {
  const lab = db.prepare('SELECT * FROM laboratorios WHERE id = 1').get();
  res.json(lab);
});

laboratorioRouter.put('/', (req, res) => {
  const {
    nombre = 'LABORATORIO CLÍNICO',
    subtitulo = '',
    direccion = '',
    telefonos = '',
    ciudad = '',
    papel_ancho_mm = 216,
    papel_alto_mm = 165,
    orientacion = 'landscape',
    moneda = 'Bs.',
  } = req.body ?? {};

  db.prepare(`
    UPDATE laboratorios
    SET nombre = ?, subtitulo = ?, direccion = ?, telefonos = ?, ciudad = ?,
        papel_ancho_mm = ?, papel_alto_mm = ?, orientacion = ?, moneda = ?
    WHERE id = 1
  `).run(
    String(nombre).trim(),
    String(subtitulo).trim(),
    String(direccion).trim(),
    String(telefonos).trim(),
    String(ciudad).trim(),
    Number(papel_ancho_mm) || 216,
    Number(papel_alto_mm) || 165,
    orientacion === 'portrait' ? 'portrait' : 'landscape',
    String(moneda || 'Bs.').trim()
  );

  const updated = db.prepare('SELECT * FROM laboratorios WHERE id = 1').get();
  res.json(updated);
});
