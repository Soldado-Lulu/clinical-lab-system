import express, { Router } from 'express';
import {
  createBackup,
  getBackupPath,
  listBackups,
  restoreBackup,
  saveUploadedBackup,
} from '../services/backupService.js';

export const backupsRouter = Router();

backupsRouter.get('/', (_req, res) => {
  res.json(listBackups());
});

backupsRouter.post('/', (_req, res) => {
  try {
    const info = createBackup('manual');
    res.status(201).json(info);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

backupsRouter.get('/:filename/download', (req, res) => {
  try {
    const fullPath = getBackupPath(req.params.filename);
    res.download(fullPath, req.params.filename);
  } catch (err) {
    res.status(404).json({ error: (err as Error).message });
  }
});

backupsRouter.post('/:filename/restore', (req, res) => {
  try {
    const result = restoreBackup(req.params.filename);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Subir un .db externo (p. ej. desde pendrive) y opcionalmente restaurarlo al instante
backupsRouter.post(
  '/upload',
  express.raw({ type: 'application/octet-stream', limit: '50mb' }),
  (req, res) => {
    try {
      const buffer = req.body as Buffer;
      if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        res.status(400).json({ error: 'No se recibió ningún archivo.' });
        return;
      }
      const originalName = String(req.header('x-filename') || 'respaldo.db');
      const saved = saveUploadedBackup(originalName, buffer);
      const autoRestore = req.query.restore === 'true';

      if (autoRestore) {
        const result = restoreBackup(saved.filename);
        res.status(201).json({ saved, restored: result });
        return;
      }

      res.status(201).json({ saved });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }
);
