import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { runMigrations } from './db/migrations';
import { seedDatabase } from './db/seed';
import tasksRouter from './routes/tasks.router';
import tagsRouter from './routes/tags.router';
import { errorMiddleware } from './middleware/error.middleware';

const app = express();
const PORT = process.env.PORT ?? 3001;

// Bootstrap database
runMigrations();
seedDatabase();

// Core middleware
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(morgan('dev'));
app.use(express.json());

// Auth middleware would go here (JWT verification, session check, etc.)

// Routes
app.use('/api/v1/tasks', tasksRouter);
app.use('/api/v1/tags', tagsRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Global error handler — must be registered after routes
app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
