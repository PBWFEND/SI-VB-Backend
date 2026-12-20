import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import laboratoriumRoutes from './src/routes/laboratorium.routes';
import authRoutes from './src/routes/auth.routes';
import protectedRoutes from './src/routes/protected.routes';
import { notFound } from './src/middlewares/notFound';
import { errorHandler } from './src/middlewares/errorHandler';
import { globalLimiter } from './src/middlewares/rateLimiter';

const app = express();

// 1. Security Headers
app.use(helmet());

// 2. CORS Selektif
app.use(cors({
  origin: process.env.NODE_ENV === 'development' 
    ? ['http://localhost:3000', 'http://localhost:5173'] 
    : ['https://domain-production-anda.com'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 3. Batas Ukuran Body (Mencegah DoS Payload besar)
app.use(express.json({ limit: '10kb' }));

// 4. Rate Limiting Global (Mencegah Spam)
app.use(globalLimiter);

app.get('/health', (_req, res) => {
  res.status(200).json({ success: true, status: 'ok', uptime: process.uptime() });
});

// Routes
app.use('/auth', authRoutes);
app.use('/protected', protectedRoutes);
app.use('/api/laboratorium', laboratoriumRoutes);

// 5. 404 & Error Handler (Aman, tidak membocorkan stack trace)
app.use(notFound);
app.use(errorHandler);

export default app;