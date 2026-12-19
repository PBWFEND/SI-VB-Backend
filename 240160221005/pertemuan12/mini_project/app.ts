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

// 1. Request ID & duration logging (paling awal)
app.use(requestContext);

// 2. Security headers
app.use(helmet());

// 3. CORS selektif dari env
app.use(
  cors({
    origin: env.CORS_ORIGINS,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id'],
  }),
);

// 4. Batas ukuran body
app.use(express.json({ limit: '10kb' }));

// 5. Rate limit global
app.use(globalLimiter);

// 6. Health check
app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// 7. Resource routes
app.use('/auth', authRoutes);
app.use('/protected', protectedRoutes);
app.use('/api/laboratorium', laboratoriumRoutes);

// 8. 404 + centralized error handler
app.use(notFound);
app.use(errorHandler);

export default app;