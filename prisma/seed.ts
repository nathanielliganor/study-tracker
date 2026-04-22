import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! }),
});

async function main() {
  const existing = await prisma.user.findUnique({
    where: { email: "admin@study.local" },
  });
  if (existing) {
    console.log("Seed user already exists.");
    return;
  }
  const hashed = await bcrypt.hash("password123", 12);
  await prisma.user.create({
    data: { email: "admin@study.local", password: hashed },
  });
  console.log("Seed user created: admin@study.local / password123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
