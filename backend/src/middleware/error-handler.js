class ApiError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

const badRequest = (message = 'Invalid request') =>
  new ApiError(message, 400, 'BAD_REQUEST');

const unauthorized = (message = 'Authentication required') =>
  new ApiError(message, 401, 'UNAUTHORIZED');

const forbidden = (message = 'You do not have permission to do this') =>
  new ApiError(message, 403, 'FORBIDDEN');

const notFound = (message = 'Resource not found') =>
  new ApiError(message, 404, 'NOT_FOUND');

const conflict = (message = 'Resource already exists') =>
  new ApiError(message, 409, 'CONFLICT');

const unprocessable = (message = 'Request failed business rules') =>
  new ApiError(message, 422, 'UNPROCESSABLE');

const tooManyRequests = (message = 'Too many requests, slow down') =>
  new ApiError(message, 429, 'TOO_MANY_REQUESTS');

const errorHandler = (err, req, res, next) => {
  console.error(err);

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.code || 'INTERNAL_ERROR',
    message: statusCode === 500
      ? 'An unexpected error occurred'
      : err.message,
    statusCode
  });
};

const notFoundHandler = (req, res) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Route ${req.method} ${req.path} does not exist`,
    statusCode: 404
  });
};

module.exports = {
  ApiError,
  errorHandler,
  notFoundHandler,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  unprocessable,
  tooManyRequests
};
