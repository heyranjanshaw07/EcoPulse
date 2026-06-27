/**
 * server.js
 * EcoEcho – Festival Impact Intelligence Platform
 * Main Express application entry point
 */

const express   = require('express');
const http      = require('http');
const cors      = require('cors');
const helmet    = require('helmet');
const morgan    = require('morgan');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');
require('dotenv').config();

const connectDB          = require('./config/db');
const { errorHandler }   = require('./middleware/errorMiddleware');

// ─── Route Imports ────────────────────────────────────────────────────────────
const authRoutes         = require('./routes/authRoutes');
const userRoutes         = require('./routes/userRoutes');
const festivalRoutes     = require('./routes/festivalRoutes');
const predictionRoutes   = require('./routes/predictionRoutes');
const leaderboardRoutes  = require('./routes/leaderboardRoutes');
const reportRoutes       = require('./routes/reportRoutes');
const storyRoutes        = require('./routes/storyRoutes');
const pledgeRoutes       = require('./routes/pledgeRoutes');

// ─── Connect Database ─────────────────────────────────────────────────────────
connectDB();

// ─── Create App & HTTP Server ─────────────────────────────────────────────────
const app    = express();
const server = http.createServer(app);

// ─── Socket.IO Setup ──────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Attach io to app so controllers can emit events
app.set('io', io);

io.on('connection', (socket) => {
  console.log(`[Socket.IO] Client connected: ${socket.id}`);

  socket.on('join-city', (city) => {
    socket.join(city);
    console.log(`[Socket.IO] Socket ${socket.id} joined room: ${city}`);
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
  });
});

// ─── Security Middleware ──────────────────────────────────────────────────────
app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── Global Rate Limiter ──────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs : parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 min
  max      : parseInt(process.env.RATE_LIMIT_MAX)        || 100,
  message  : { success: false, message: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders:   false,
});
app.use('/api', limiter);

// ─── Body Parsers ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── HTTP Logger ──────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success : true,
    message : '🌿 EcoEcho API is running',
    version : '1.0.0',
    docs    : '/api/docs',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    success   : true,
    status    : 'healthy',
    uptime    : process.uptime(),
    timestamp : new Date().toISOString(),
    env       : process.env.NODE_ENV,
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/users',        userRoutes);
app.use('/api/festivals',    festivalRoutes);
app.use('/api/predict',      predictionRoutes);
app.use('/api/leaderboard',  leaderboardRoutes);
app.use('/api/reports',      reportRoutes);
app.use('/api/story',        storyRoutes);
app.use('/api/pledge',       pledgeRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success : false,
    message : `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🌿 EcoEcho API Server`);
  console.log(`   Mode    : ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Port    : ${PORT}`);
  console.log(`   URL     : http://localhost:${PORT}`);
  console.log(`   Socket  : WebSocket enabled\n`);
});

// ─── Unhandled Rejections ─────────────────────────────────────────────────────
process.on('unhandledRejection', (err) => {
  console.error('[Unhandled Rejection]', err.message);
  server.close(() => process.exit(1));
});

module.exports = { app, server };
