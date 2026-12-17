import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import postRoutes from './routes/posts.js';
import adminRoutes from './routes/admin.js';

const app = express();
const PORT = process.env.PORT || 4000;
app.set('trust proxy', 1);

app.use(helmet());
const allowedOrigins = [...new Set([
  ...(process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:5174').split(',').map(origin => origin.trim()),
  'https://linkup-university-admin-sivabalanchellappa.vercel.app',
  'https://linkup-university-admin-g7xmol8cn-sivabalanchellappa.vercel.app',
  'https://linkup-university-platform.vercel.app'
].filter(Boolean))];
app.use(cors({ origin: allowedOrigins, credentials: false }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false }));

const databaseConnected = () => mongoose.connection.readyState === 1;

// Liveness: keep Render aware that the HTTP process is running even while Atlas is
// temporarily unreachable. The database state is reported explicitly in the body.
app.get('/api/health', (_req, res) => {
  const database = databaseConnected() ? 'connected' : 'disconnected';
  res.status(200).json({
    status: database === 'connected' ? 'ok' : 'degraded',
    service: 'LINKUP API',
    database,
    timestamp: new Date().toISOString()
  });
});

// Readiness: use this endpoint when a caller specifically needs database-backed APIs.
app.get('/api/ready', (_req, res) => {
  const database = databaseConnected() ? 'connected' : 'disconnected';
  res.status(database === 'connected' ? 200 : 503).json({
    status: database === 'connected' ? 'ready' : 'not_ready',
    service: 'LINKUP API',
    database
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.code === 11000 ? 409 : (err.name === 'CastError' ? 400 : (err.status || 500));
  const message = status >= 500 && process.env.NODE_ENV === 'production'
    ? 'Unexpected server error'
    : (err.message || 'Unexpected server error');
  res.status(status).json({ message });
});

app.use((_req, res) => res.status(404).json({ message: 'API route not found.' }));

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function connectToMongoWithRetry() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is missing. Database-backed endpoints will remain unavailable.');
    return;
  }

  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('JWT_SECRET must be at least 32 characters. Authentication endpoints will not work correctly.');
  }

  while (mongoose.connection.readyState !== 1) {
    try {
      await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000
      });
      console.log('MongoDB connected');
      return;
    } catch (error) {
      // Never log the connection URI or credentials.
      console.error('MongoDB connection attempt failed:', error.name || 'ConnectionError', error.message || 'No details');
      console.log('Retrying MongoDB connection in 5 seconds...');
      await delay(5000);
    }
  }
}

// Bind the HTTP port first so Render can health-check the process. MongoDB
// connection retries continue in the background until Atlas becomes reachable.
app.listen(PORT, () => {
  console.log(`LINKUP API listening on ${PORT}`);
  void connectToMongoWithRetry();
});
