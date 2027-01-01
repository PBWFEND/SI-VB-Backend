import { Router } from "express";
import { dokumenOpenAPI } from "../docs/openapi.js";
import { halamanDokumentasi } from "../docs/halaman.js";

export const docsRoutes = Router();

docsRoutes.get("/openapi.json", (_request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.status(200).json(dokumenOpenAPI);
});

docsRoutes.get("/docs", (_request, response) => {
  response.setHeader("Content-Type", "text/html; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.status(200).send(halamanDokumentasi(dokumenOpenAPI));
});
