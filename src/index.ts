import express, { Application } from 'express';
import cors from 'cors';
import { connectDB } from './config/database';
import { config } from './config/environment';
import { errorHandler } from './middlewares/errorHandler';

// Routes
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import businessRoutes from './routes/businessRoutes';
import fieldRoutes from './routes/fieldRoutes';
import scheduleRoutes from './routes/scheduleRoutes';
import reservationRoutes from './routes/reservationRoutes';
import notificationRoutes from './routes/notificationRoutes';
import adminRoutes from './routes/adminRoutes';

const app: Application = express();

/**
 * Middleware setup
 */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * Routes setup
 */
app.use('/api/auth', authRoutes);
app.use('/api', userRoutes);
app.use('/api/businesses', businessRoutes);
app.use('/api/fields', fieldRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Sports Field Reservation API is running',
  });
});

/**
 * 404 handler
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

/**
 * Global error handler
 */
app.use(errorHandler);

/**
 * Database connection and server startup
 */
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start server
    const port = config.port || 3000;
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
      console.log(`Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
