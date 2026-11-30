import { PrismaClient } from "@prisma/client";

/** Prisma singleton. SQLite locally and in the demo container; swap DATABASE_URL for PostgreSQL. */
const g = globalThis as unknown as { __prisma?: PrismaClient };

export const db = g.__prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.__prisma = db;
