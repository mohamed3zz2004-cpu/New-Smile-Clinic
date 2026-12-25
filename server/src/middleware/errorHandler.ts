import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: err.issues.map(e => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) console.error('[Error]', req.method, err.name);
  return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? 'Internal Server Error' :
      err.type ? 'Invalid request body' : err.message,
  });
}
