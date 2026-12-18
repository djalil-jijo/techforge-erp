import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { appendAuditLog, readErpDb, writeErpDb } from "@/lib/erp-db";

export async function GET() {
  const session = await requireRole(["admin", "teacher"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const db = await readErpDb();
  return NextResponse.json({ machines: db.machines || [] });
}

export async function PATCH(request: NextRequest) {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await request.json()) as {
    id: string;
    action: "add_hours" | "maintain";
    hours?: number;
  };
  const db = await readErpDb();
  const machines = db.machines || [];
  const machine = machines.find((m) => m.id === body.id);
  if (!machine) {
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  }

  if (body.action === "add_hours") {
    const added = Number(body.hours || 10);
    machine.hoursSinceMaintenance += added;
    machine.totalLifetimeHours += added;

    if (machine.hoursSinceMaintenance >= machine.maintenanceIntervalHours) {
      machine.status = "يحتاج صيانة";
      db.notifications.unshift({
        id: `NTF-${Date.now().toString().slice(-4)}`,
        title: `تنبيه صيانة تنبؤية: ${machine.name}`,
        message: `بلغت ساعات التشغيل ${machine.hoursSinceMaintenance} ساعة (الحد: ${machine.maintenanceIntervalHours} ساعة).`,
        type: "warning",
        createdAt: "الآن",
        read: false,
        link: "/admin/machines",
      });
    }

    await writeErpDb(db);
    await appendAuditLog({
      actor: session.name,
      role: session.role,
      action: "تحديث ساعات تشغيل آلة",
      module: "مراقبة الآلات والصيانة",
      details: `إضافة +${added} ساعة لـ ${machine.name} (المجموع: ${machine.hoursSinceMaintenance} ساعة)`,
    });
    return NextResponse.json({ machine });
  }

  machine.hoursSinceMaintenance = 0;
  machine.status = "متاح";
  machine.lastMaintenance = new Date().toISOString().slice(0, 10);
  await writeErpDb(db);
  await appendAuditLog({
    actor: session.name,
    role: session.role,
    action: "إتمام صيانة دورية",
    module: "مراقبة الآلات والصيانة",
    details: `تصفير عداد الصيانة للآلة ${machine.name}`,
  });
  return NextResponse.json({ machine });
}
