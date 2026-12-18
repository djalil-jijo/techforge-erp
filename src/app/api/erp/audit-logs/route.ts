import { NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { readErpDb } from "@/lib/erp-db";

export async function GET() {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const db = await readErpDb();
  return NextResponse.json({ auditLogs: db.auditLogs });
}
