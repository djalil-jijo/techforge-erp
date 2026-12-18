import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { readErpDb, writeErpDb } from "@/lib/erp-db";

export async function GET() {
  const session = await requireRole(["admin", "teacher", "portal"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const db = await readErpDb();
  return NextResponse.json({ notifications: db.notifications });
}

export async function PATCH(request: NextRequest) {
  const session = await requireRole(["admin", "teacher", "portal"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await request.json()) as { id?: string; markAllRead?: boolean };
  const db = await readErpDb();

  if (body.markAllRead) {
    db.notifications = db.notifications.map((n) => ({ ...n, read: true }));
  } else if (body.id) {
    db.notifications = db.notifications.map((n) =>
      n.id === body.id ? { ...n, read: true } : n
    );
  }

  await writeErpDb(db);
  return NextResponse.json({ notifications: db.notifications });
}
