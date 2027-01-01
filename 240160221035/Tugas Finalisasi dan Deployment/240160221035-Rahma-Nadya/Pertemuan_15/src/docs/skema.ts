export type Skema = {
  type?: string | string[];
  required?: string[];
  properties?: Record<string, Skema>;
  items?: Skema;
  enum?: unknown[];
  minimum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  format?: string;
  description?: string;
  example?: unknown;
  $ref?: string;
};

export const cocokSkema = (
  skema: Skema,
  nilai: unknown,
  schemas: Record<string, Skema>,
): boolean => {
  if (skema.$ref) {
    const nama = skema.$ref.replace("#/components/schemas/", "");
    const target = schemas[nama];
    if (!target) return false;
    return cocokSkema(target, nilai, schemas);
  }

  if (skema.enum && !skema.enum.includes(nilai)) {
    return false;
  }

  if (skema.type) {
    const jenis = Array.isArray(skema.type) ? skema.type : [skema.type];
    const cocokTipe = jenis.some((t) => {
      if (t === "integer") return typeof nilai === "number" && Number.isInteger(nilai);
      if (t === "number") return typeof nilai === "number" && Number.isFinite(nilai);
      if (t === "array") return Array.isArray(nilai);
      if (t === "object") return typeof nilai === "object" && nilai !== null && !Array.isArray(nilai);
      if (t === "null") return nilai === null;
      return typeof nilai === t;
    });
    if (!cocokTipe) return false;
  }

  if (typeof nilai === "string") {
    if (skema.minLength !== undefined && nilai.length < skema.minLength) return false;
    if (skema.maxLength !== undefined && nilai.length > skema.maxLength) return false;
  }

  if (typeof nilai === "number") {
    if (skema.minimum !== undefined && nilai < skema.minimum) return false;
  }

  if (Array.isArray(nilai) && skema.items) {
    if (!nilai.every((item) => cocokSkema(skema.items!, item, schemas))) {
      return false;
    }
  }

  if (typeof nilai === "object" && nilai !== null && !Array.isArray(nilai)) {
    const obj = nilai as Record<string, unknown>;
    if (skema.required) {
      for (const field of skema.required) {
        if (!(field in obj)) return false;
      }
    }
    if (skema.properties) {
      for (const [kunci, subSkema] of Object.entries(skema.properties)) {
        if (kunci in obj && obj[kunci] !== undefined) {
          if (!cocokSkema(subSkema, obj[kunci], schemas)) return false;
        }
      }
    }
  }

  return true;
};
