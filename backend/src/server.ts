import express from 'express';
import cors from 'cors';
import env from './config/env';
import { errorHandler } from './middlewares/errorHandler';
import logger from './utils/logger';

// Import routes
import authRoutes from './modules/auth/auth.router';
import userRoutes from './modules/users/users.router';
import leadRoutes from './modules/leads/leads.router';
import clientRoutes from './modules/clients/clients.router';
import productRoutes from './modules/products/products.router';
import claimRoutes from './modules/claims/claims.router';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/products', productRoutes);
app.use('/api/claims', claimRoutes);

// Error handler (must be last)
app.use(errorHandler);

const PORT = env.PORT || 5000;

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${env.NODE_ENV}`);
});

