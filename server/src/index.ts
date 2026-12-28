import express from 'express';
import cors from 'cors';
import { initSchema } from './db.js';
import { pacientesRouter } from './routes/pacientes.js';
import { examenesRouter } from './routes/examenes.js';
import { laboratorioRouter } from './routes/laboratorio.js';

initSchema();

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

app.listen(PORT, () => {
  console.log(`🚀 API Laboratorio escuchando en http://localhost:${PORT}`);
});
