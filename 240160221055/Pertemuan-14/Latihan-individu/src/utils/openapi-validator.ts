import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import YAML from "yaml";
import type { Ajv as AjvInstance, ValidateFunction, Options } from "ajv";
import type { FormatsPlugin } from "ajv-formats";

const require = createRequire(import.meta.url);
const AjvCtor =
  (
    require("ajv") as {
      default?: new (opts?: Options) => AjvInstance;
    } & (new (opts?: Options) => AjvInstance)
  ).default ?? (require("ajv") as new (opts?: Options) => AjvInstance);
const addFormats =
  (require("ajv-formats") as { default?: FormatsPlugin } & FormatsPlugin)
    .default ?? (require("ajv-formats") as FormatsPlugin);

export interface OpenApiDocument {
  openapi: string;
  info: Record<string, unknown>;
  servers: Array<Record<string, unknown>>;
  tags: Array<Record<string, unknown>>;
  paths: Record<string, Record<string, unknown>>;
  components: {
    securitySchemes?: Record<string, unknown>;
    parameters?: Record<string, unknown>;
    schemas: Record<string, unknown>;
    responses?: Record<string, unknown>;
  };
}

export function loadOpenApiDocument(filePath = "openapi.yaml"): OpenApiDocument {
  const resolved = path.resolve(process.cwd(), filePath);
  const raw = fs.readFileSync(resolved, "utf8");
  return YAML.parse(raw) as OpenApiDocument;
}

export function createOpenApiValidator(doc: OpenApiDocument) {
  const ajv = new AjvCtor({
    allErrors: true,
    strict: false,
  });
  addFormats(ajv);

  const rootId = "openapi.json";
  ajv.addSchema({
    $id: rootId,
    ...doc,
  });

  const validateBySchemaName = (
    schemaName: string,
    data: unknown
  ): { valid: boolean; errors: string[] } => {
    const ref = `${rootId}#/components/schemas/${schemaName}`;
    const validator: ValidateFunction =
      ajv.getSchema(ref) ?? ajv.compile({ $ref: ref });
    const valid = Boolean(validator(data));
    const errors = (validator.errors ?? []).map(
      (err) => `${err.instancePath || "/"} ${err.message ?? "invalid"}`
    );
    return { valid, errors };
  };

  return {
    ajv,
    validateBySchemaName,
  };
}
