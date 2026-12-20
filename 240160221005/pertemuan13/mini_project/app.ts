import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './src/config/env';
import { requestContext } from './src/middlewares/requestContext';
import { globalLimiter } from './src/middlewares/rateLimiter';
import { notFound } from './src/middlewares/notFound';
import { errorHandler } from './src/middlewares/errorHandler';
import laboratoriumRoutes from './src/routes/laboratorium.routes';
import authRoutes from './src/routes/auth.routes';
import protectedRoutes from './src/routes/protected.routes';

const app = express();

app.use(requestContext);
app.use(helmet());

app.use(
  cors({
    origin: env.CORS_ORIGINS,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id'],
  }),
);

app.use(express.json({ limit: '10kb' }));
app.use(globalLimiter);

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/auth', authRoutes);
app.use('/protected', protectedRoutes);
app.use('/api/laboratorium', laboratoriumRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;