import request from "supertest";
import app from "../app";

async function loginAs(email: string, password: string) {
  const res = await request(app).post("/api/auth/login").send({ email, password });
  return res.body.data.token as string;
}

describe("PINJAMAN ENDPOINT", () => {
  let userToken: string;
  let penggunaId: number;

  beforeAll(async () => {
    userToken = await loginAs("user@test.com", "rahasia123");
    const loginRes = await request(app).post("/api/auth/login").send({ email: "user@test.com", password: "rahasia123" });
    penggunaId = loginRes.body.data.user.id;
  });

  describe("POST /api/pinjaman", () => {
    it("[POSITIF] user pinjam buku -> 201", async () => {
      const res = await request(app).post("/api/pinjaman").set("Authorization", `Bearer ${userToken}`).send({ bukuId: 1, penggunaId });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it("[NEGATIF] stok habis -> 400", async () => {
      const res = await request(app).post("/api/pinjaman").set("Authorization", `Bearer ${userToken}`).send({ bukuId: 2, penggunaId });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("[NEGATIF] buku tidak ada -> 404 NOT_FOUND", async () => {
      const res = await request(app).post("/api/pinjaman").set("Authorization", `Bearer ${userToken}`).send({ bukuId: 99999, penggunaId });
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe("NOT_FOUND");
    });
  });

  describe("PATCH /api/pinjaman/:id/kembalikan", () => {
    it("[POSITIF] kembalikan pinjaman -> 200", async () => {
      const create = await request(app).post("/api/pinjaman").set("Authorization", `Bearer ${userToken}`).send({ bukuId: 1, penggunaId });
      const id = create.body.data.id;
      const res = await request(app).patch(`/api/pinjaman/${id}/kembalikan`).set("Authorization", `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe("selesai");
    });

    it("[NEGATIF] kembalikan yang sudah selesai -> 400", async () => {
      const create = await request(app).post("/api/pinjaman").set("Authorization", `Bearer ${userToken}`).send({ bukuId: 1, penggunaId });
      const id = create.body.data.id;
      await request(app).patch(`/api/pinjaman/${id}/kembalikan`).set("Authorization", `Bearer ${userToken}`);
      const res = await request(app).patch(`/api/pinjaman/${id}/kembalikan`).set("Authorization", `Bearer ${userToken}`);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("[NEGATIF] kembalikan pinjaman tidak ada -> 404", async () => {
      const res = await request(app).patch("/api/pinjaman/99999/kembalikan").set("Authorization", `Bearer ${userToken}`);
      expect(res.status).toBe(404);
      expect(res.body.code).toBe("NOT_FOUND");
    });
  });
});