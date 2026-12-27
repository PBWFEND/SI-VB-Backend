import request from "supertest";
import app from "../app";

async function loginAs(email: string, password: string) {
  const res = await request(app).post("/auth/login").send({ email, password });
  return res.body.data.token as string;
}

describe("PINJAMAN ENDPOINT", () => {
  let userToken: string;
  let adminToken: string;
  let penggunaId: number;

  beforeAll(async () => {
    userToken = await loginAs("user@test.com", "rahasia123");
    adminToken = await loginAs("admin@test.com", "rahasia123");

    const loginRes = await request(app)
      .post("/auth/login")
      .send({ email: "user@test.com", password: "rahasia123" });
    penggunaId = loginRes.body.data.user.id;
  });

  describe("POST /pinjaman", () => {
    it("[POSITIF] user meminjam buku stok tersedia -> 201 + stok berkurang", async () => {
      const res = await request(app)
        .post("/pinjaman")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ bukuId: 1, penggunaId });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty("message", "Pinjaman dibuat");
      expect(res.body.data).toMatchObject({
        bukuId: 1,
        penggunaId,
        status: "aktif",
      });
      expect(res.body.data).toHaveProperty("id");

      const check = await request(app)
        .get("/buku/1")
        .set("Authorization", `Bearer ${adminToken}`);
      expect(check.body.data.stok).toBe(2);
    });

    it("[NEGATIF] pinjam buku stok habis -> 400", async () => {
      const res = await request(app)
        .post("/pinjaman")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ bukuId: 2, penggunaId });

      expect(res.status).toBe(400);
      expect(res.body).toMatchObject({
        status: "error",
        message: "Stok buku habis",
      });
    });

    it("[NEGATIF] pinjam buku tidak ditemukan -> 404", async () => {
      const res = await request(app)
        .post("/pinjaman")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ bukuId: 9999, penggunaId });

      expect(res.status).toBe(404);
      expect(res.body).toMatchObject({
        status: "error",
        message: "Buku tidak ditemukan",
      });
    });
  });

  describe("PATCH /pinjaman/:id/kembalikan", () => {
    it("[POSITIF] kembalikan pinjaman aktif -> 200 + status selesai", async () => {
      const create = await request(app)
        .post("/pinjaman")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ bukuId: 1, penggunaId });
      const pinjamanId = create.body.data.id;

      const res = await request(app)
        .patch(`/pinjaman/${pinjamanId}/kembalikan`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("message", "Dikembalikan");
      expect(res.body.data.status).toBe("selesai");
      expect(res.body.data.tanggalKembali).not.toBeNull();
    });

    it("[NEGATIF] kembalikan pinjaman yang sudah selesai -> 400", async () => {
      const create = await request(app)
        .post("/pinjaman")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ bukuId: 1, penggunaId });
      const pinjamanId = create.body.data.id;

      await request(app)
        .patch(`/pinjaman/${pinjamanId}/kembalikan`)
        .set("Authorization", `Bearer ${userToken}`);

      const res = await request(app)
        .patch(`/pinjaman/${pinjamanId}/kembalikan`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body).toMatchObject({
        status: "error",
        message: "Sudah dikembalikan",
      });
    });

    it("[NEGATIF] kembalikan pinjaman tidak ditemukan -> 404", async () => {
      const res = await request(app)
        .patch(`/pinjaman/99999/kembalikan`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toMatchObject({
        status: "error",
        message: "Pinjaman tidak ditemukan",
      });
    });
  });
});