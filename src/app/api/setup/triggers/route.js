import { readFileSync } from "fs";
import { join } from "path";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";

/**
 * Applies PostgreSQL triggers (admin/setup endpoint).
 * In production, run prisma/sql/triggers.sql via migration or CI instead.
 */
export async function POST(request) {
  if (process.env.SETUP_SECRET) {
    const secret = request.headers.get("x-setup-secret");
    if (secret !== process.env.SETUP_SECRET) {
      return jsonError("Forbidden", 403);
    }
  } else {
    const user = await requireUser();
    if (!user) return jsonError("Unauthorized", 401);
  }

  try {
    const sqlPath = join(process.cwd(), "prisma", "sql", "triggers.sql");
    const sql = readFileSync(sqlPath, "utf-8");
    const statements = sql
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith("--"));

    for (const statement of statements) {
      if (statement) {
        await prisma.$executeRawUnsafe(`${statement};`);
      }
    }

    return jsonOk({ message: "Triggers applied successfully" });
  } catch (error) {
    console.error("Trigger setup error:", error);
    return jsonError(error.message || "Failed to apply triggers", 500);
  }
}
