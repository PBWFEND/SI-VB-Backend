import request from "supertest";
import app from "../app";

async function loginAs(email: string, password: string) {
  const res = await request(app).post("/auth/login").send({ email, password });
  return res.body.data.token as string;
}

describe("BUKU ENDPOINT", () => {
  let adminToken: string;
  let userToken: string;

  beforeAll(async () => {
    adminToken = await loginAs("admin@test.com", "rahasia123");
    userToken = await loginAs("user@test.com", "rahasia123");
  });

  describe("GET /buku", () => {
    it("[POSITIF] admin mengambil daftar buku -> 200 + array", async () => {
      const res = await request(app)
        .get("/buku")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(2);
      expect(res.body.data[0]).toHaveProperty("judul");
      expect(res.body.data[0]).toHaveProperty("stok");
    });

    it("[NEGATIF] akses tanpa token -> 401", async () => {
      const res = await request(app).get("/buku");

      expect(res.status).toBe(401);
      expect(res.body).toMatchObject({
        status: "error",
        message: "Akses ditolak. Token tidak ditemukan.",
      });
    });

    it("[NEGATIF] akses dengan token invalid -> 401", async () => {
      const res = await request(app)
        .get("/buku")
        .set("Authorization", "Bearer token-palsu");

      expect(res.status).toBe(401);
      expect(res.body).toMatchObject({
        status: "error",
        message: "Token tidak valid atau sudah kedaluwarsa.",
      });
    });
  });

  describe("POST /buku", () => {
    it("[POSITIF] admin menambah buku -> 201 + data tersimpan", async () => {
      const res = await request(app)
        .post("/buku")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ judul: "Buku Baru Test", penulis: "Penulis Test", tahun: 2024, stok: 2 });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty("message", "Buku dibuat");
      expect(res.body.data).toMatchObject({
        judul: "Buku Baru Test",
        penulis: "Penulis Test",
        tahun: 2024,
        stok: 2,
      });
      expect(res.body.data).toHaveProperty("id");
    });

    it("[NEGATIF] user biasa menambah buku -> 403 (RBAC)", async () => {
      const res = await request(app)
        .post("/buku")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ judul: "Buku User", penulis: "User", tahun: 2024, stok: 1 });

      expect(res.status).toBe(403);
      expect(res.body).toMatchObject({
        status: "error",
        message: "Akses ditolak. Anda tidak memiliki izin (role tidak sesuai).",
      });
    });

    it("[NEGATIF] admin kirim payload tidak valid -> 400 (kontrak error)", async () => {
      const res = await request(app)
        .post("/buku")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ judul: "", penulis: "X", tahun: 99999, stok: -1 });

      expect(res.status).toBe(400);
      expect(res.body).toMatchObject({
        status: "error",
        message: "Validasi gagal",
      });
      expect(res.body).toHaveProperty("requestId");
    });
  });
});