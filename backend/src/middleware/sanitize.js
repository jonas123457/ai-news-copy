const sanitizeHtml = require('sanitize-html');

function stripHtml(str) {
  if (typeof str !== 'string') return str;
  return sanitizeHtml(str, { allowedTags: [], allowedAttributes: {} });
}

function deepSanitize(obj) {
  if (typeof obj === 'string') {
    return stripHtml(obj).trim();
  }
  if (Array.isArray(obj)) {
    return obj.map(deepSanitize);
  }
  if (obj && typeof obj === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      sanitized[key] = deepSanitize(value);
    }
    return sanitized;
  }
  return obj;
}

function sanitizeBody(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = deepSanitize(req.body);
  }
  next();
}

function sanitizeResponse(req, res, next) {
  const originalJson = res.json.bind(res);
  res.json = (data) => {
    if (data && typeof data === 'object') {
      data = deepSanitize(data);
    }
    return originalJson(data);
  };
  next();
}

function isPositiveInt(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0;
}

function isAllowedValue(value, allowed) {
  return allowed.includes(value);
}

function applySecurityMiddleware(app) {
  app.use(require('express').json({ limit: '1mb' }));
  app.use(require('express').urlencoded({ extended: false, limit: '1mb' }));
  app.use(sanitizeBody);
  app.use(sanitizeResponse);
}

module.exports = {
  sanitizeBody,
  sanitizeResponse,
  applySecurityMiddleware,
  stripHtml,
  deepSanitize,
  isPositiveInt,
  isAllowedValue
};
