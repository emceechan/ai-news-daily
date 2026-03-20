import { PrismaClient } from "@/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { join } from "path";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const dbPath = join(process.cwd(), "dev.db");
  const adapter = new PrismaBetterSqlite3({ url: dbPath });
  return new PrismaClient({ adapter });
}

// Always create a fresh client after schema changes in dev.
// For SQLite (better-sqlite3) there is no connection pool, so
// re-creating the client is cheap and avoids stale-model bugs.
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = createPrismaClient();
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();
