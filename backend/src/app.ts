import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes.ts';
import dashboardRoutes from './routes/dashboard.routes.ts';
import resumeRoutes from './routes/resume.routes.ts';
import jdRoutes from './routes/jd.routes.ts';
import interviewRoutes from './routes/interview.routes.ts';
import codingRoutes from './routes/coding.routes.ts';
import roadmapRoutes from './routes/roadmap.routes.ts';
import analyticsRoutes from './routes/analytics.routes.ts';
import chatRoutes from './routes/chat.routes.ts';
import notificationRoutes from './routes/notifications.routes.ts';
import { errorMiddleware } from './middleware/error.middleware.ts';
import { isPgConnected } from './utils/db.ts';
import { isGeminiConfigured } from './services/gemini.service.ts';

dotenv.config();

export function createApiApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      frameguard: false,
    })
  );

  app.use(
    cors({
      origin: true,
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 180,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests. Please try again shortly.' },
  });
  app.use('/api', apiLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      status: 'ok',
      database: isPgConnected() ? 'postgresql' : 'in-memory',
      geminiConfigured: isGeminiConfigured(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/resume', resumeRoutes);
  app.use('/api/jd', jdRoutes);
  app.use('/api/interview', interviewRoutes);
  app.use('/api/coding', codingRoutes);
  app.use('/api/roadmap', roadmapRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/notifications', notificationRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({ success: false, message: 'API route not found.' });
  });

  app.use(errorMiddleware);

  return app;
}
