// UAS: menyalin dokumen OpenAPI dari kode ke docs/openapi.json
import { mkdirSync, writeFileSync } from "node:fs";
import { dokumenOpenAPI } from "../src/docs/openapi.ts";

mkdirSync("docs", { recursive: true });
writeFileSync("docs/openapi.json", JSON.stringify(dokumenOpenAPI, null, 2) + "\n");
console.log("docs/openapi.json dibuat");
