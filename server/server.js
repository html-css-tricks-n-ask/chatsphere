const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const connectDB = require('./config/db');
const { initSockets } = require('./sockets');
const errorMiddleware = require('./middleware/error.middleware');
const apiRouter = require('./routes');
const ApiError = require('./utils/apiError');

// Initialize express app
const app = express();
const server = http.createServer(app);

// Connect to Database
connectDB();

// Global Middlewares
app.use(helmet());
app.use(cors({
  origin: function (origin, callback) {
    // Allow any localhost/127.0.0.1 port in development mode
    if (process.env.NODE_ENV === 'development') {
      if (!origin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
    }

    const allowed = [];
    if (process.env.CORS_ORIGIN) {
      allowed.push(process.env.CORS_ORIGIN);
    }
    
    if (!origin || allowed.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true, limit: '16kb' }));

// HTTP Request Logger
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Mount API routes
app.use('/api/v1', apiRouter);

// Catch-all for undefined routes
app.use('*', (req, res, next) => {
  next(new ApiError(404, `Route ${req.originalUrl} not found`));
});

// Centralized Error Handling Middleware
app.use(errorMiddleware);

// Boot server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
