// Pertemuan 14: response nyata dibandingkan dengan dokumen
import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import { halamanDokumentasi } from "../../src/docs/halaman.ts";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";
import { mulaiApp } from "../helpers.ts";

let api: Awaited<ReturnType<typeof mulaiApp>>;
before(async () => {
  api = await mulaiApp();
});
after(async () => {
  await api.hentikan();
});
beforeEach(async () => {
  await api.bersihkan();
});

// Status harus tercantum di operasi, dan body harus cocok dengan skemanya
const periksa = async (method: string, template: string, status: number, path = template, body?: unknown, token?: string) => {
  const balasan = await api.kirim(method, path, body, token);
  assert.equal(balasan.status, status, `${method} ${path}`);
  const kontrak = dokumenOpenAPI.paths[template][method.toLowerCase()].responses[status];
  assert.ok(kontrak, `status ${status} tidak terdokumentasi pada ${method} ${template}`);
  if (kontrak.content) {
    const { schema } = kontrak.content["application/json"];
    assert.ok(cocokSkema(schema, balasan.body, dokumenOpenAPI.components.schemas), `${method} ${path} tidak sesuai skema`);
  }
  return balasan;
};

const alat = dokumenOpenAPI.components.schemas.PeralatanBaru.example;

describe("kesesuaian dokumen dan implementasi", () => {
  it("authentication sesuai kontrak", async () => {
    const akun = dokumenOpenAPI.components.schemas.Register.example;
    await periksa("POST", "/auth/register", 201, "/auth/register", akun);
    await periksa("POST", "/auth/register", 409, "/auth/register", akun);
    const login = await periksa("POST", "/auth/login", 200, "/auth/login", { email: akun.email, password: akun.password });
    await periksa("GET", "/auth/me", 200, "/auth/me", undefined, login.body.data.token);
    await periksa("POST", "/auth/login", 401, "/auth/login", { email: akun.email, password: "salah-sekali" });
  });

  it("peralatan jalur sukses sesuai kontrak", async () => {
    const t = api.tokenStaf;
    await periksa("GET", "/health", 200);
    await periksa("POST", "/peralatan", 201, "/peralatan", alat, t);
    await periksa("GET", "/peralatan", 200, "/peralatan", undefined, t);
    await periksa("GET", "/peralatan/{id}", 200, "/peralatan/1", undefined, t);
    await periksa("PATCH", "/peralatan/{id}", 200, "/peralatan/1", { kondisi: "rusak" }, t);
    await periksa("DELETE", "/peralatan/{id}", 204, "/peralatan/1", undefined, t);
  });

  it("peralatan jalur gagal sesuai kontrak", async () => {
    const t = api.tokenStaf;
    await periksa("GET", "/peralatan", 401);
    await periksa("GET", "/peralatan", 400, "/peralatan?minJumlah=abc", undefined, t);
    await periksa("GET", "/peralatan/{id}", 404, "/peralatan/999", undefined, t);
    await periksa("POST", "/peralatan", 403, "/peralatan", alat, api.tokenMahasiswa);
    await periksa("POST", "/peralatan", 400, "/peralatan", {}, t);
    await periksa("POST", "/peralatan", 201, "/peralatan", alat, t);
    await periksa("POST", "/peralatan", 409, "/peralatan", alat, t);
  });

  it("tidak mendokumentasikan endpoint yang tidak ada", async () => {
    for (const [template, operasi] of Object.entries(dokumenOpenAPI.paths)) {
      for (const method of Object.keys(operasi)) {
        const balasan = await api.kirim(method.toUpperCase(), template.replace("{id}", "1"), undefined, api.tokenStaf);
        assert.ok(!String(balasan.body?.message).startsWith("Endpoint "), `${method} ${template}`);
      }
    }
  });
});

describe("GET /openapi.json dan /docs", () => {
  it("menyajikan dokumen dan halaman dari sumber yang sama", async () => {
    const json = await api.kirim("GET", "/openapi.json");
    assert.equal(json.status, 200);
    assert.deepEqual(json.body, JSON.parse(JSON.stringify(dokumenOpenAPI)));
    for (const path of Object.keys(dokumenOpenAPI.paths)) assert.ok(halamanDokumentasi().includes(path), path);
  });
});
