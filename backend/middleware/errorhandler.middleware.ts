import type { NextFunction, Request, Response } from 'express';

// Express recognises an error handler by its four parameters, so req and next stay.
function errorHandler(
  error: Error & { status?: number },
  req: Request,
  res: Response,
  next: NextFunction,
) {
  error.status = error.status || 500;

  res.status(error.status).json({
    error: {
      status: error.status,
      message: error.message || 'Internal Server Error',
      stack: error.stack || '',
    },
  });
}

export default errorHandler;
