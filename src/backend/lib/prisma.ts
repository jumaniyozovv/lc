// prisma.ts (Prisma 6) — typed so TS knows the hash is omitted
import { PrismaClient } from "@prisma/client";

function createPrismaClient() {
  return new PrismaClient({ omit: { user: { passwordHash: true } } });
}

const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof createPrismaClient>;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;