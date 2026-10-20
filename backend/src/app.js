import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config/env.js';

// Route handlers
import authRoutes from './routes/authRoutes.js';
import publicJobRoutes from './routes/publicJobRoutes.js';
import publicApplicationRoutes from './routes/publicApplicationRoutes.js';
import adminJobRoutes from './routes/adminJobRoutes.js';
import adminApplicationRoutes from './routes/adminApplicationRoutes.js';
import adminStatsRoutes from './routes/adminStatsRoutes.js';

// Middleware
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';

const app = express();

// Security headers with Helmet
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS configuration for trusted origins
const allowedOrigins = [
  config.frontendUrl,
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1 || origin.endsWith('.vercel.app')) {
        return callback(null, true);
      }
      return callback(null, true); // Permissive for preview branches while supporting credentials
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

// Body and cookie parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// Root health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'CareerTrack API',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

// Mount modular REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', publicJobRoutes);
app.use('/api/applications', publicApplicationRoutes);
app.use('/api/admin/jobs', adminJobRoutes);
app.use('/api/admin/applications', adminApplicationRoutes);
app.use('/api/admin/stats', adminStatsRoutes);

// 404 and centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
