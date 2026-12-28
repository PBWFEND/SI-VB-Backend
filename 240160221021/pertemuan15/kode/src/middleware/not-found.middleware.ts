// 404 dijadikan AppError agar formatnya sama dengan error lain
import type { RequestHandler } from "express";
import { notFoundError } from "../errors/app-error.ts";

export const tanganiTidakDitemukan: RequestHandler = (request, _response, next) => {
  next(notFoundError(`Endpoint ${request.method} ${request.path} tidak ditemukan`));
};
