export const errorHandler = (err, req, res, next) => {
  console.error('Unhandled Application Error:', err);

  const statusCode = err.status || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    error: err.name || 'System Error',
    message: message,
    details: err.details || null,
    timestamp: new Date().toISOString()
  });
};
