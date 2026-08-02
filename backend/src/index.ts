import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import { errorMiddleware } from './middleware/error.middleware';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);

// Add empty routes for others for now to avoid 404 on frontend proxy
app.use('/api/dashboard', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/resume', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/jd', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/interview', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/coding', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/roadmap', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/analytics', (req, res) => { res.json({ success: true, data: {} }); });
app.use('/api/chat', (req, res) => { res.json({ success: true, data: {} }); });

// Error handling
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
