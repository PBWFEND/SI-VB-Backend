import request from "supertest";
import app from "../app";

async function loginAs(email: string, password: string) {
  const res = await request(app).post("/api/auth/login").send({ email, password });
  return res.body.data.token as string;
}

describe("BUKU ENDPOINT", () => {
  let adminToken: string;
  let userToken: string;

  beforeAll(async () => {
    adminToken = await loginAs("admin@test.com", "rahasia123");
    userToken = await loginAs("user@test.com", "rahasia123");
  });

  describe("GET /api/buku", () => {
    it("[POSITIF] daftar buku publik -> 200", async () => {
      const res = await request(app).get("/api/buku");
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("[NEGATIF] detail buku tidak ada -> 404 NOT_FOUND", async () => {
      const res = await request(app).get("/api/buku/999999");
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe("NOT_FOUND");
    });
  });

  describe("POST /api/buku", () => {
    it("[POSITIF] admin tambah buku -> 201", async () => {
      const res = await request(app).post("/api/buku").set("Authorization", `Bearer ${adminToken}`).send({ judul: "Buku Baru", penulis: "Penulis", tahun: 2024, stok: 2 });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it("[NEGATIF] user biasa tambah buku -> 403", async () => {
      const res = await request(app).post("/api/buku").set("Authorization", `Bearer ${userToken}`).send({ judul: "Buku User", penulis: "User", tahun: 2024, stok: 1 });
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it("[NEGATIF] payload invalid -> 400", async () => {
      const res = await request(app).post("/api/buku").set("Authorization", `Bearer ${adminToken}`).send({ judul: "", penulis: "X", tahun: 99999, stok: -1 });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});