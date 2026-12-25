import type { NextFunction, Request, Response } from "express";
import { notFoundError } from "../errors/app-error";

export const notFoundMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  next(notFoundError(`Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`));
};
