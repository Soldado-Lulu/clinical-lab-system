import express from 'express';
import cors from 'cors';
import { initSchema } from './db.js';
import { pacientesRouter } from './routes/pacientes.js';
import { examenesRouter } from './routes/examenes.js';
import { laboratorioRouter } from './routes/laboratorio.js';
import { backupsRouter } from './routes/backups.js';
import { ensureMonthlyBackup } from './services/backupService.js';

initSchema();
ensureMonthlyBackup();

// Verificar automáticamente cada 12 horas si cambió de mes para crear el backup mensual
setInterval(() => {
  try {
    ensureMonthlyBackup();
  } catch (err) {
    console.error('Error en verificación de backup mensual:', err);
  }
}, 12 * 60 * 60 * 1000);

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.use('/api/laboratorio', laboratorioRouter);
app.use('/api/pacientes', pacientesRouter);
app.use('/api/examenes', examenesRouter);
app.use('/api/backups', backupsRouter);

app.listen(PORT, () => {
  console.log(`🚀 API Laboratorio escuchando en http://localhost:${PORT}`);
});
