import { ZodError } from 'zod';

export const errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: err.issues[0]?.message || 'Validation error',
    });
  }
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'Field';
    return res.status(409).json({ message: `${field} already exists` });
  }
  const status = err.status || err.statusCode || 500;
  const message = status >= 500 && !err.expose ? err.message || 'Internal server error' : err.message;
  res.status(status).json({ message });
};
