// Pemeriksa skema sederhana. pattern dan format tercantum di dokumen tetapi tidak diperiksa di sini.
type Skema = Record<string, any>;

export const cocokSkema = (skema: Skema, nilai: unknown, komponen: Record<string, Skema>): boolean => {
  if (skema.$ref) {
    const target = komponen[skema.$ref.replace("#/components/schemas/", "")];
    if (!target) throw new Error(`Rujukan tidak ditemukan: ${skema.$ref}`);
    return cocokSkema(target, nilai, komponen);
  }
  if (skema.allOf) return skema.allOf.every((s: Skema) => cocokSkema(s, nilai, komponen));
  if (Array.isArray(skema.type)) return skema.type.some((type: string) => cocokSkema({ ...skema, type }, nilai, komponen));
  if (skema.type === "null") return nilai === null;
  if (skema.enum && !skema.enum.includes(nilai)) return false;

  if (skema.type === "string") {
    return typeof nilai === "string" && nilai.length >= (skema.minLength ?? 0) && nilai.length <= (skema.maxLength ?? Infinity);
  }
  if (skema.type === "integer") {
    return Number.isInteger(nilai) && (nilai as number) >= (skema.minimum ?? -Infinity) && (nilai as number) <= (skema.maximum ?? Infinity);
  }
  if (skema.type === "boolean") return typeof nilai === "boolean";
  if (skema.type === "array") return Array.isArray(nilai) && nilai.every((isi) => cocokSkema(skema.items, isi, komponen));
  if (skema.type === "object") {
    if (typeof nilai !== "object" || nilai === null || Array.isArray(nilai)) return false;
    const isi = nilai as Record<string, unknown>;
    const properti: Record<string, Skema> = skema.properties ?? {};
    if ((skema.required ?? []).some((k: string) => !(k in isi))) return false;
    if (Object.keys(isi).length < (skema.minProperties ?? 0)) return false;
    if (skema.additionalProperties === false && Object.keys(isi).some((k) => !(k in properti))) return false;
    return Object.entries(properti).every(([k, s]) => !(k in isi) || cocokSkema(s, isi[k], komponen));
  }
  return true;
};
