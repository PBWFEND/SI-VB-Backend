import request from "supertest";
import app from "../app";

describe("AUTH ENDPOINT", () => {
  describe("POST /auth/login", () => {
    it("[POSITIF] login berhasil dengan kredensial valid -> 200 + token", async () => {
      const res = await request(app)
        .post("/auth/login")
        .send({ email: "admin@test.com", password: "rahasia123" });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("message", "Login berhasil");
      expect(res.body).toHaveProperty("data.token");
      expect(typeof res.body.data.token).toBe("string");
      expect(res.body.data.user).toMatchObject({
        email: "admin@test.com",
        role: "admin",
      });
      expect(res.headers["x-request-id"]).toBeDefined();
    });

    it("[NEGATIF] login gagal password salah -> 401", async () => {
      const res = await request(app)
        .post("/auth/login")
        .send({ email: "admin@test.com", password: "salah" });

      expect(res.status).toBe(401);
      expect(res.body).toMatchObject({
        status: "error",
        message: "Email atau password salah",
      });
      expect(res.body).toHaveProperty("requestId");
    });

    it("[NEGATIF] login gagal payload tidak lengkap -> 400", async () => {
      const res = await request(app)
        .post("/auth/login")
        .send({ email: "admin@test.com" });

      expect(res.status).toBe(400);
      expect(res.body).toMatchObject({
        status: "error",
        message: "Email dan password wajib diisi",
      });
    });
  });

  describe("POST /auth/register", () => {
    it("[POSITIF] register user baru berhasil -> 201", async () => {
      const res = await request(app)
        .post("/auth/register")
        .send({ nama: "User Baru", email: "baru@test.com", password: "rahasia123" });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty("message", "Registrasi berhasil");
      expect(res.body.data).toMatchObject({
        nama: "User Baru",
        email: "baru@test.com",
        role: "user",
      });
      expect(res.body.data).not.toHaveProperty("password");
    });

    it("[NEGATIF] register gagal email sudah terdaftar -> 400", async () => {
      const res = await request(app)
        .post("/auth/register")
        .send({ nama: "Duplikat", email: "admin@test.com", password: "rahasia123" });

      expect(res.status).toBe(400);
      expect(res.body).toMatchObject({
        status: "error",
        message: "Email sudah terdaftar",
      });
    });

    it("[NEGATIF] register gagal email format salah -> 400", async () => {
      const res = await request(app)
        .post("/auth/register")
        .send({ nama: "X", email: "bukan-email", password: "123" });

      expect(res.status).toBe(400);
      expect(res.body).toMatchObject({ status: "error", message: "Validasi gagal" });
    });
  });
});