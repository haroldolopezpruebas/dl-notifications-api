import { Request, Response } from 'express';
import { validationResult } from 'express-validator';

export class ApiError extends Error {
  statusCode = 0;
  constructor(statusCode: number, message: string, name?: string) {
    super();
    this.statusCode = statusCode;
    this.message = message;
    this.name = name? name : "Error"
  }
}

export class NotFoundError extends ApiError {
  constructor(message: string) {
    super(404, message, "Error");
  }
}

export class UnauthenticatedError extends ApiError {
  constructor(message: string) {
    super(401, message, "Error");
  }
}

export const handleError = (err: any, req: Request, res: Response): void => {
  // console.log('🚀 ~ file: error.ts ~ line 26 ~ handleError ~ err', err);
  let statusCode: number = 500;
  let message: string = 'Server Error';
  const errors = validationResult(req);

  if (err.statusCode) {
    statusCode = err.statusCode;
    message = err.message;
  }

  res.status(statusCode).json({
    status: err.name,
    statusCode,
    message,
    errors: !errors.isEmpty() ? errors.array() : null,
  });
  return;
};
