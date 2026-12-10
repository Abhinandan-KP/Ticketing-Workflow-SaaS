import type { Request, Response, NextFunction, RequestHandler } from 'express';

// async function ke error ko next() ko de deta hai, taaki errorHandler sambhale
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };