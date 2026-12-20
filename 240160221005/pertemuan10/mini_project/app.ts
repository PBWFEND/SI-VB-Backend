import 'dotenv/config';
import express from 'express';
import laboratoriumRoutes from './src/routes/laboratorium.routes';
import authRoutes from './src/routes/auth.routes';
import protectedRoutes from './src/routes/protected.routes';
import { notFound } from './src/middlewares/notFound';
import { errorHandler } from './src/middlewares/errorHandler';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ success: true, status: 'ok', uptime: process.uptime() });
});

app.use('/auth', authRoutes);
app.use('/protected', protectedRoutes);
app.use('/api/laboratorium', laboratoriumRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;