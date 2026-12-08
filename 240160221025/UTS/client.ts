import { PrismaClient } from "./prisma/generated/client";

// Singleton pattern untuk mencegah koneksi berlebih saat development
export const prisma = new PrismaClient();