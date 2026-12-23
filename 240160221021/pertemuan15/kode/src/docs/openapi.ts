// Pertemuan 14: dokumen OpenAPI, satu sumber untuk /openapi.json, /docs, client, dan test
export type Skema = Record<string, any>;
type Operasi = {
  tags: string[];
  summary: string;
  operationId: string;
  parameters?: Skema[];
  requestBody?: Skema;
  security?: Skema[];
  responses: Record<string, Skema>;
};

const ref = (nama: string) => ({ $ref: `#/components/schemas/${nama}` });
const teks = (lain: Skema = {}) => ({ type: "string", ...lain });
const angka = (lain: Skema = {}) => ({ type: "integer", ...lain });
const objek = (required: string[], properties: Skema, lain: Skema = {}) => ({ type: "object", required, properties, ...lain });
const sukses = (data: Skema) =>
  objek(["success", "message", "data", "requestId"], {
    success: { type: "boolean" }, message: teks(), data, requestId: teks({ format: "uuid" }),
  });
const headers = { "X-Request-Id": { description: "Sama dengan requestId pada body", schema: teks({ format: "uuid" }) } };
const json = (description: string, skema: string) => ({ description, headers, content: { "application/json": { schema: ref(skema) } } });
const body = (skema: string) => ({ required: true, content: { "application/json": { schema: ref(skema) } } });

const PESAN_ERROR: Record<number, string> = {
  400: "Input tidak valid atau JSON rusak",
  401: "Token tidak ada, salah, kedaluwarsa, atau kredensial salah",
  403: "Role tidak diizinkan",
  404: "Data tidak ditemukan",
  409: "Data sudah ada",
  413: "Body lebih dari 100kb",
  429: "Melewati batas permintaan",
  500: "Kesalahan server",
};
// 429 dan 500 bisa terjadi di semua endpoint
const gagal = (...status: number[]) =>
  Object.fromEntries([...status, 429, 500].map((s) => [s, json(PESAN_ERROR[s], "ResponsError")]));

const op = (tag: string, operationId: string, summary: string, responses: Skema, lain: Partial<Operasi> = {}): Operasi =>
  ({ tags: [tag], operationId, summary, ...lain, responses });
const token = { security: [{ bearerAuth: [] }] };
const id = { name: "id", in: "path", required: true, description: "Bilangan bulat positif", schema: angka({ minimum: 1 }), example: 1 };
const query = (name: string, description: string, schema: Skema) => ({ name, in: "query", required: false, description, schema });

const contohAlat = { id: 1, nama: "Mikroskop Binokuler", kode: "LAB-001", kondisi: "baik", jumlah: 5, merek: "Olympus" };
const kondisi = teks({ enum: ["baik", "rusak", "perbaikan"] });
const fieldAlat = {
  nama: teks({ minLength: 3, maxLength: 100 }),
  kode: teks({ minLength: 3, maxLength: 20, pattern: "^[A-Za-z0-9-]+$", description: "Unik, disimpan huruf besar" }),
  kondisi,
  jumlah: angka({ minimum: 1, maximum: 10000, description: "Bawaan 1" }),
  merek: teks({ minLength: 1, maxLength: 50, description: "Opsional" }),
};

export const dokumenOpenAPI = {
  openapi: "3.1.0",
  info: { title: "API Peralatan Laboratorium", version: "1.2.0", description: "REST API peralatan laboratorium dengan JWT dan role." },
  servers: [{ url: "http://localhost:3008", description: "Server lokal" }],
  tags: [
    { name: "Kesehatan", description: "Pemeriksaan server" },
    { name: "Authentication", description: "Akun dan token" },
    { name: "Peralatan", description: "Data peralatan laboratorium" },
  ],
  paths: {
    "/health": { get: op("Kesehatan", "cekKesehatan", "Memeriksa server hidup", { 200: json("Server hidup", "ResponsHealth"), ...gagal() }) },
    "/ready": { get: op("Kesehatan", "cekKesiapan", "Memeriksa kesiapan menerima trafik (database)",
      { 200: json("Siap", "ResponsReady"), 503: json("Belum siap", "ResponsReady"), ...gagal() }) },
    "/auth/register": {
      post: op("Authentication", "daftarAkun", "Membuat akun mahasiswa",
        { 201: json("Akun dibuat", "ResponsPengguna"), ...gagal(400, 409, 413) }, { requestBody: body("Register") }),
    },
    "/auth/login": {
      post: op("Authentication", "masuk", "Menukar email dan password dengan token",
        { 200: json("Login berhasil", "ResponsLogin"), ...gagal(400, 401, 413) }, { requestBody: body("Login") }),
    },
    "/auth/me": {
      get: op("Authentication", "profilSaya", "Profil pemilik token", { 200: json("Profil", "ResponsPengguna"), ...gagal(401, 404) }, token),
    },
    "/peralatan": {
      get: op("Peralatan", "daftarPeralatan", "Daftar peralatan, urut nama",
        { 200: json("Daftar peralatan", "ResponsDaftarPeralatan"), ...gagal(400, 401) },
        {
          ...token,
          parameters: [
            query("kondisi", "Saring kondisi", kondisi),
            query("nama", "Potongan nama, tidak membedakan huruf besar dan kecil", teks({ maxLength: 100 })),
            query("minJumlah", "Jumlah minimum, 0 sampai 10000", teks({ pattern: "^\\d+$" })),
          ],
        }),
      post: op("Peralatan", "tambahPeralatan", "Menambah peralatan (staf)",
        { 201: json("Peralatan dibuat", "ResponsPeralatan"), ...gagal(400, 401, 403, 409, 413) },
        { ...token, requestBody: body("PeralatanBaru") }),
    },
    "/peralatan/{id}": {
      get: op("Peralatan", "detailPeralatan", "Detail satu peralatan",
        { 200: json("Detail", "ResponsPeralatan"), ...gagal(400, 401, 404) }, { ...token, parameters: [id] }),
      patch: op("Peralatan", "ubahPeralatan", "Mengubah sebagian data (staf)",
        { 200: json("Data diubah", "ResponsPeralatan"), ...gagal(400, 401, 403, 404, 409, 413) },
        { ...token, parameters: [id], requestBody: body("PerubahanPeralatan") }),
      delete: op("Peralatan", "hapusPeralatan", "Menghapus peralatan (staf)",
        { 204: { description: "Terhapus, tanpa body", headers }, ...gagal(400, 401, 403, 404) }, { ...token, parameters: [id] }),
    },
  } as Record<string, Record<string, Operasi>>,
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
    schemas: {
      Peralatan: objek(["id", "nama", "kode", "kondisi", "jumlah", "merek"], { id: angka({ minimum: 1 }), ...fieldAlat, merek: { type: ["string", "null"], maxLength: 50 } }, { example: contohAlat }),
      PeralatanBaru: objek(["nama", "kode", "kondisi"], fieldAlat,
        { additionalProperties: false, example: { nama: "Mikroskop Binokuler", kode: "LAB-001", kondisi: "baik", jumlah: 5, merek: "Olympus" } }),
      PerubahanPeralatan: objek([], fieldAlat, { additionalProperties: false, minProperties: 1, example: { kondisi: "perbaikan" } }),
      Register: objek(["nama", "email", "password"], {
        nama: teks({ minLength: 1, maxLength: 100 }),
        email: teks({ format: "email", maxLength: 254 }),
        password: teks({ minLength: 8, maxLength: 128 }),
      }, { example: { nama: "Ayu Lestari", email: "ayu@example.test", password: "contoh-password" } }),
      Login: objek(["email", "password"], { email: teks({ format: "email", maxLength: 254 }), password: teks({ minLength: 1, maxLength: 128 }) },
        { example: { email: "ayu@example.test", password: "contoh-password" } }),
      Pengguna: objek(["id", "nama", "email", "role", "createdAt"], {
        id: angka(), nama: teks(), email: teks(), role: teks({ enum: ["mahasiswa", "staf"] }), createdAt: teks({ format: "date-time" }),
      }, { example: { id: 1, nama: "Ayu Lestari", email: "ayu@example.test", role: "mahasiswa", createdAt: "2026-12-01T00:00:00.000Z" } }),
      ResponsHealth: sukses(objek(["status"], { status: teks({ enum: ["up"] }) })),
      ResponsReady: sukses(objek(["status", "pemeriksaan"], {
        status: teks({ enum: ["siap", "belum"] }),
        pemeriksaan: objek(["database"], { database: { type: "boolean" } }),
      })),
      ResponsPengguna: sukses(ref("Pengguna")),
      ResponsLogin: sukses({ allOf: [ref("Pengguna"), objek(["token"], { token: teks() })] }),
      ResponsPeralatan: sukses(ref("Peralatan")),
      ResponsDaftarPeralatan: sukses(objek(["total", "data"], { total: angka({ minimum: 0 }), data: { type: "array", items: ref("Peralatan") } })),
      ResponsError: objek(["success", "code", "message", "requestId"], {
        success: { type: "boolean" },
        code: teks({ enum: ["VALIDATION_ERROR", "UNAUTHORIZED", "FORBIDDEN", "NOT_FOUND", "CONFLICT", "TOO_MANY_REQUESTS", "INTERNAL"] }),
        message: teks(),
        details: { type: "array", items: teks() },
        requestId: teks({ format: "uuid" }),
      }, { example: { success: false, code: "VALIDATION_ERROR", message: "Data tidak valid", details: ["Field nama wajib diisi dengan teks"], requestId: "3f2b8c1e-5d4a-4e7b-9a10-2c6d8e9f0a1b" } }),
    } as Record<string, Skema>,
  },
};
