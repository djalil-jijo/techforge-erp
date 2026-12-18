import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { appendAuditLog, FablabOrder, readErpDb, writeErpDb } from "@/lib/erp-db";

export async function GET() {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const db = await readErpDb();
  return NextResponse.json({ orders: db.fablabOrders });
}

// Public endpoint called by /order-service to submit a new FabLab order
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<FablabOrder>;
    const db = await readErpDb();

    const newOrder: FablabOrder = {
      id: `FAB-2026-${String(db.fablabOrders.length + 1).padStart(3, "0")}`,
      customerName: (body.customerName || "").trim() || "عميل FabLab",
      customerPhone: (body.customerPhone || "").trim() || "غير محدد",
      service: body.service || "3dp",
      material: body.material || "PLA Plastic",
      infill: Number(body.infill || 20),
      qty: Number(body.qty || 1),
      dimensions: body.dimensions || { x: 100, y: 100, z: 50 },
      fileName: body.fileName || "model.stl",
      estimatedPrice: Number(body.estimatedPrice || 0),
      createdAt: new Date().toISOString().slice(0, 10),
      status: "قيد المراجعة",
    };

    db.fablabOrders.unshift(newOrder);
    db.notifications.unshift({
      id: `NTF-${Date.now().toString().slice(-4)}`,
      title: "طلب تصنيع FabLab جديد",
      message: `طلب جديد (${newOrder.id}) من ${newOrder.customerName} بقيمة تقديرية ${newOrder.estimatedPrice.toLocaleString()} دج.`,
      type: "info",
      createdAt: "الآن",
      read: false,
      link: "/admin/fablab-orders",
    });

    await writeErpDb(db);
    await appendAuditLog({
      actor: newOrder.customerName,
      role: "public",
      action: "إرسال طلب تصنيع FabLab",
      module: "طلبات التصنيع FabLab",
      details: `طلب ${newOrder.id} (${newOrder.service.toUpperCase()}) للملف ${newOrder.fileName}`,
    });

    return NextResponse.json({ order: newOrder }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "تعذر إرسال طلب التصنيع." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await request.json()) as {
    id: string;
    status: FablabOrder["status"];
  };
  const db = await readErpDb();
  const order = db.fablabOrders.find((o) => o.id === body.id);
  if (!order) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  order.status = body.status;
  await writeErpDb(db);
  await appendAuditLog({
    actor: session.name,
    role: session.role,
    action: "تحديث حالة طلب FabLab",
    module: "طلبات التصنيع FabLab",
    details: `تغيير حالة الطلب ${order.id} إلى ${order.status}`,
  });
  return NextResponse.json({ order });
}
