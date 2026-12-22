import { beforeAll, afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { prisma } from "../src/config/prisma.js";

let adminToken = "";

beforeAll(async () => {
  await prisma.absensi.deleteMany();
  await prisma.pengguna.deleteMany();
  const register = await request(app).post("/auth/register").send({
    nama: "Admin Uji", email: "admin-uji@example.com", password: "password123"
  });
  expect(register.status).toBe(201);
  await prisma.pengguna.update({
    where: { email: "admin-uji@example.com" },
    data: { role: "ADMIN" }
  });
  const login = await request(app).post("/auth/login").send({
    email: "admin-uji@example.com", password: "password123"
  });
  adminToken = login.body.data.token;
});

afterAll(async () => {
  await prisma.$disconnect();
});

beforeEach(async () => {
  await prisma.absensi.deleteMany();
});

describe("API Absensi", () => {
  it("menolak akses tanpa token", async () => {
    const response = await request(app).get("/absensi");
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it("membuat dan membaca data absensi", async () => {
    const created = await request(app)
      .post("/absensi")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        namaAnggota: "Rifqie",
        tanggal: "2026-12-22",
        status: "HADIR",
        keterangan: "Hadir tepat waktu"
      });

    expect(created.status).toBe(201);
    const id = created.body.data.id;

    const detail = await request(app)
      .get(`/absensi/${id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(detail.status).toBe(200);
    expect(detail.body.data.namaAnggota).toBe("Rifqie");
  });

  it("menolak data dengan status yang tidak valid", async () => {
    const response = await request(app)
      .post("/absensi")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ namaAnggota: "Rifqie", tanggal: "2026-12-22", status: "LIBUR" });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });
});
