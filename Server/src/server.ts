import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { config } from './config';
import { connectDb } from './db';
import { authRouter } from './auth/discord';
import { apiRouter } from './routes';
import { setupRealtime } from './realtime';

const app = express();
const httpServer = createServer(app);

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: config.webOrigin,
    methods: ['GET', 'POST'],
  },
});

app.use(cors({ origin: config.webOrigin, credentials: true }));
app.use(cookieParser());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// OpenAPI spec (for codegen / docs)
app.get('/openapi.json', (_req, res) => {
  const p = path.join(__dirname, '..', 'openapi.json');
  const spec = fs.readFileSync(p, 'utf-8');
  res.setHeader('Content-Type', 'application/json').send(spec);
});

app.use('/auth', authRouter);
app.use('/api', apiRouter);

// Socket.IO: auth + room handling
setupRealtime(io);
app.set('io', io);

async function start(): Promise<void> {
  await connectDb();
  httpServer.listen(config.port, () => {
    console.log(`Server listening on port ${config.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
