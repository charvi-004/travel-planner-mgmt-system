/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { readFileSync } = require("fs");
const { join } = require("path");

const prisma = new PrismaClient();

async function main() {
  const sql = readFileSync(join(__dirname, "../prisma/sql/triggers.sql"), "utf-8");
  const blocks = sql
    .split(/;\s*\n/)
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith("--"));

  for (const block of blocks) {
    await prisma.$executeRawUnsafe(`${block};`);
    console.log("Executed:", block.slice(0, 60).replace(/\n/g, " "), "...");
  }
  console.log("Triggers applied.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
