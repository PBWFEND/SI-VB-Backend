import request from "supertest";
import app from "../app";

describe("AUTH ENDPOINT", () => {
  describe("POST /auth/login", () => {
    it("[POSITIF] login berhasil dengan kredensial valid -> 200 + token", async () => {