import { env } from "./src/config/env.js";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "./prisma/generated/client.js";

const adapter = new PrismaLibSql({
  url: env.DATABASE_URL,
});

export const prisma = new PrismaClient({ adapter });
