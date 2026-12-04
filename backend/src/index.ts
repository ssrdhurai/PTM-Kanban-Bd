import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { requireAuth } from './middleware/auth';
import authRouter from './routes/auth';
import usersRouter from './routes/users';
import institutionsRouter from './routes/institutions';
import boardsRouter from './routes/boards';
import columnsRouter from './routes/columns';
import cardsRouter from './routes/cards';
import { ensureSeeded } from './utils/autoSeed';

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'PTM Backend (10T NCC)' });
});

app.use('/api/auth', authRouter);

// Protected API routes (require valid JWT)
app.use('/api/users', requireAuth, usersRouter);
app.use('/api/institutions', requireAuth, institutionsRouter);
app.use('/api/boards', requireAuth, boardsRouter);
app.use('/api/columns', requireAuth, columnsRouter);
app.use('/api/cards', requireAuth, cardsRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('API Error:', err);
  const message = err instanceof Error ? err.message : 'Internal server error';
  res.status(500).json({ error: message });
});

ensureSeeded()
  .catch((err) => {
    console.error('Auto-seed error:', err);
  })
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`PadhiOrugallu Task Manager (PTM) API listening on http://localhost:${PORT}`);
    });
  });
