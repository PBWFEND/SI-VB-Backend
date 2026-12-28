/** Pertemuan 11 - Validasi query string sebelum controller. */

import type { NextFunction, Request, Response } from "express";

import { validationError } from "../errors/app-error.ts";

const KONDISI = ["baik", "rusak", "perbaikan"];
const QUERY_DIKENAL = ["kondisi", "nama", "minJumlah"];

export const validasiQueryPeralatan = (request: Request, response: Response, next: NextFunction) => {
  const { kondisi, nama, minJumlah } = request.query;
  const errors: string[] = [];
  const filter: { kondisi?: string; nama?: string; minJumlah?: number } = {};

  for (const kunci of Object.keys(request.query)) {
    if (!QUERY_DIKENAL.includes(kunci)) errors.push(`Query ${kunci} tidak dikenal`);
  }

  if (kondisi !== undefined) {
    if (typeof kondisi === "string" && KONDISI.includes(kondisi)) filter.kondisi = kondisi;
    else errors.push(`Query kondisi harus salah satu dari: ${KONDISI.join(", ")}`);
  }

  if (nama !== undefined) {
    if (typeof nama === "string" && nama.length <= 100 && !/[\u0000-\u001f\u007f]/.test(nama)) filter.nama = nama;
    else errors.push("Query nama harus teks tunggal maksimal 100 karakter");
  }

  if (minJumlah !== undefined) {
    if (typeof minJumlah === "string" && /^\d+$/.test(minJumlah) && Number(minJumlah) <= 10000) {
      filter.minJumlah = Number(minJumlah);
    } else {
      errors.push("Query minJumlah harus bilangan bulat 0 sampai 10000");
    }
  }

  if (errors.length > 0) {
    next(validationError(errors, "Query tidak valid"));
    return;
  }

  response.locals.filter = filter;
  next();
};
