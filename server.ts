import express from 'express';
import cors from 'cors';
import path from 'path';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import apiRoutes from './server/routes/index.js';
import { checkDbConnection } from './server/config/db.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Security Middleware
  app.use(helmet({
      contentSecurityPolicy: false, // let vite handle it during dev, or configure tightly for prod
      crossOriginEmbedderPolicy: false
  }));
  app.use(cookieParser(process.env.COOKIE_SECRET || 'fallback_cookie_secret_change_me'));
  
  // CORS configuration
  app.use(cors({
      origin: process.env.NODE_ENV === 'production' ? process.env.FRONTEND_URL : true,
      credentials: true
  }));

  app.use(express.json({ limit: '10kb' })); // Body payload limit

  // Rate limiting
  const apiLimiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
      message: 'Too many requests from this IP, please try again after 15 minutes',
      standardHeaders: true,
      legacyHeaders: false,
  });

  // Mount API Routes with rate limiter
  app.use('/api', apiLimiter, apiRoutes);

  // Health Check Directory
  app.get('/api/health', async (req, res) => {
    const isDbConnected = await checkDbConnection();
    res.json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      database: isDbConnected ? 'connected' : 'disconnected' 
    });
  });

  // Vite middleware for development or Static files for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
