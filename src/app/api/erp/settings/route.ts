import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { appendAuditLog, ErpSettings, readErpDb, writeErpDb } from "@/lib/erp-db";

export async function GET() {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const db = await readErpDb();
  return NextResponse.json({ settings: db.settings });
}

export async function PUT(request: NextRequest) {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await request.json()) as Partial<ErpSettings>;
  const db = await readErpDb();
  db.settings = {
    ...db.settings,
    ...body,
    taxRate: Number(body.taxRate ?? db.settings.taxRate),
  };
  await writeErpDb(db);
  await appendAuditLog({
    actor: session.name,
    role: session.role,
    action: "تحديث إعدادات النظام",
    module: "إعدادات النظام",
    details: `تعديل الإعدادات العامة للمركز (${db.settings.centerName})`,
  });
  return NextResponse.json({ settings: db.settings });
}
