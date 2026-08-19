const cors = require('cors');

function configureCors(options = {}) {
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    return (req, res, next) => next();
  }

  const allowedOrigins = options.allowedOrigins || [
    'http://localhost:5173',
    'http://localhost:8080',
    'http://localhost:3000'
  ];

  return cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.warn('[CORS] Blocked request from origin');
        callback(new Error('CORS: Origin not allowed'));
      }
    },
    credentials: true,
    methods: options.allowedMethods || ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: options.allowedHeaders || [
      'Content-Type',
      'Authorization',
      'x-api-key',
      'x-requested-with'
    ],
    maxAge: 3600
  });
}

module.exports = { configureCors };
