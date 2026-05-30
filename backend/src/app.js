import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import routes from './routes/index.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { apiLimiter } from './middlewares/rateLimit.middleware.js';

const app = express();

// Set security HTTP headers
app.use(helmet());

// Enable CORS with credentials for httpOnly cookie support
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// Cookie parser for reading httpOnly refresh tokens
app.use(cookieParser());

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', apiLimiter);

// Mounting Main API Routes
app.use('/api', routes);

// Global 404 handler
app.use((req, res, next) => {
  const error = new Error(`Cannot find endpoint ${req.originalUrl} on this server.`);
  res.status(404);
  next(error);
});

// Centralized error handler middleware
app.use(errorHandler);

export default app;
