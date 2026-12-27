import request from "supertest";
import app from "../app";

describe("AUTH ENDPOINT", () => {
  describe("POST /api/auth/login", () => {
    it("[POSITIF] login berhasil -> 200 + token", async () => {
      const res = await request(app).post("/api/auth/login").send({ email: "admin@test.com", password: "rahasia123" });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
    });

    it("[NEGATIF] password salah -> 401", async () => {
      const res = await request(app).post("/api/auth/login").send({ email: "admin@test.com", password: "salah" });
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe("UNAUTHORIZED");
    });

    it("[NEGATIF] payload tidak lengkap -> 400", async () => {
      const res = await request(app).post("/api/auth/login").send({ email: "admin@test.com" });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("POST /api/auth/register", () => {
    it("[POSITIF] register baru -> 201", async () => {
      const res = await request(app).post("/api/auth/register").send({ nama: "User Baru", email: "baru@test.com", password: "rahasia123" });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it("[NEGATIF] email duplikat -> 400", async () => {
      const res = await request(app).post("/api/auth/register").send({ nama: "Dup", email: "admin@test.com", password: "rahasia123" });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});