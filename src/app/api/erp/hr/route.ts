import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { appendAuditLog, LeaveRequest, PayrollRecord, readErpDb, writeErpDb } from "@/lib/erp-db";

export async function GET() {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const db = await readErpDb();
  return NextResponse.json({ payroll: db.payroll, leaves: db.leaves });
}

export async function POST(request: NextRequest) {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await request.json()) as {
    kind: "payroll" | "leave";
    data: Partial<PayrollRecord> & Partial<LeaveRequest>;
  };
  const db = await readErpDb();

  if (body.kind === "payroll") {
    const newRecord: PayrollRecord = {
      id: `PAY-2026-${String(db.payroll.length + 1).padStart(2, "0")}`,
      employeeName: body.data.employeeName || "موظف جديد",
      roleTitle: body.data.roleTitle || "أستاذ",
      contractType: body.data.contractType || "دائم",
      baseSalary: Number(body.data.baseSalary || 0),
      hoursWorked: Number(body.data.hoursWorked || 0),
      hourlyRate: Number(body.data.hourlyRate || 0),
      bonus: Number(body.data.bonus || 0),
      deductions: Number(body.data.deductions || 0),
      month: body.data.month || "يونيو 2026",
      status: "معلق",
    };
    db.payroll.unshift(newRecord);
    await writeErpDb(db);
    await appendAuditLog({
      actor: session.name,
      role: session.role,
      action: "إضافة كشف راتب",
      module: "الموارد البشرية والرواتب",
      details: `إضافة راتب ${newRecord.employeeName} (${newRecord.id})`,
    });
    return NextResponse.json({ record: newRecord }, { status: 201 });
  }

  const newLeave: LeaveRequest = {
    id: `LVE-${String(db.leaves.length + 1).padStart(3, "0")}`,
    employeeName: body.data.employeeName || "موظف",
    leaveType: body.data.leaveType || "إجازة سنوية",
    startDate: body.data.startDate || new Date().toISOString().slice(0, 10),
    endDate: body.data.endDate || new Date().toISOString().slice(0, 10),
    days: Number(body.data.days || 1),
    reason: body.data.reason || "طلب شخصي",
    status: "قيد المراجعة",
  };
  db.leaves.unshift(newLeave);
  await writeErpDb(db);
  await appendAuditLog({
    actor: session.name,
    role: session.role,
    action: "تسجيل طلب إجازة",
    module: "الموارد البشرية والرواتب",
    details: `طلب إجازة لـ ${newLeave.employeeName} (${newLeave.days} أيام)`,
  });
  return NextResponse.json({ leave: newLeave }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await request.json()) as {
    kind: "payroll" | "leave";
    id: string;
    status: string;
  };
  const db = await readErpDb();

  if (body.kind === "payroll") {
    const item = db.payroll.find((p) => p.id === body.id);
    if (!item) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    item.status = body.status as PayrollRecord["status"];
    await writeErpDb(db);
    await appendAuditLog({
      actor: session.name,
      role: session.role,
      action: "تحديث حالة راتب",
      module: "الموارد البشرية والرواتب",
      details: `تغيير حالة ${item.id} (${item.employeeName}) إلى ${item.status}`,
    });
    return NextResponse.json({ record: item });
  }

  const leave = db.leaves.find((l) => l.id === body.id);
  if (!leave) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  leave.status = body.status as LeaveRequest["status"];
  await writeErpDb(db);
  await appendAuditLog({
    actor: session.name,
    role: session.role,
    action: "مراجعة طلب إجازة",
    module: "الموارد البشرية والرواتب",
    details: `تحديث طلب ${leave.id} (${leave.employeeName}) إلى ${leave.status}`,
  });
  return NextResponse.json({ leave });
}
