import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { appendAuditLog, PurchaseOrder, readErpDb, Supplier, writeErpDb } from "@/lib/erp-db";

export async function GET() {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const db = await readErpDb();
  return NextResponse.json({
    suppliers: db.suppliers,
    purchaseOrders: db.purchaseOrders,
  });
}

export async function POST(request: NextRequest) {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await request.json()) as {
    kind: "supplier" | "po";
    data: Partial<Supplier> & Partial<PurchaseOrder>;
  };
  const db = await readErpDb();

  if (body.kind === "supplier") {
    const supplier: Supplier = {
      id: `SUP-${String(db.suppliers.length + 1).padStart(2, "0")}`,
      name: body.data.name || "مورد جديد",
      category: body.data.category || "معدات عامة",
      phone: body.data.phone || "",
      email: body.data.email || "",
      city: body.data.city || "الجزائر",
      rating: Number(body.data.rating || 4.5),
    };
    db.suppliers.unshift(supplier);
    await writeErpDb(db);
    await appendAuditLog({
      actor: session.name,
      role: session.role,
      action: "إضافة مورد",
      module: "المشتريات والموردون",
      details: `إضافة المورد ${supplier.name} (${supplier.id})`,
    });
    return NextResponse.json({ supplier }, { status: 201 });
  }

  const supplier = db.suppliers.find((s) => s.id === body.data.supplierId);
  const qty = Number(body.data.quantity || 1);
  const unitPrice = Number(body.data.unitPrice || 0);
  const po: PurchaseOrder = {
    id: `PO-2026-${String(db.purchaseOrders.length + 1).padStart(3, "0")}`,
    supplierId: supplier?.id || "SUP-01",
    supplierName: supplier?.name || body.data.supplierName || "مورد",
    itemSummary: body.data.itemSummary || "مواد خام",
    quantity: qty,
    unitPrice,
    totalAmount: qty * unitPrice,
    orderDate: new Date().toISOString().slice(0, 10),
    status: "مؤكد",
  };
  db.purchaseOrders.unshift(po);
  await writeErpDb(db);
  await appendAuditLog({
    actor: session.name,
    role: session.role,
    action: "إنشاء أمر شراء",
    module: "المشتريات والموردون",
    details: `أمر شراء ${po.id} من ${po.supplierName} بقيمة ${po.totalAmount} دج`,
  });
  return NextResponse.json({ purchaseOrder: po }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await request.json()) as {
    id: string;
    status: PurchaseOrder["status"];
  };
  const db = await readErpDb();
  const po = db.purchaseOrders.find((p) => p.id === body.id);
  if (!po) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  po.status = body.status;
  if (body.status === "تم الاستلام") {
    db.notifications.unshift({
      id: `NTF-${Date.now().toString().slice(-4)}`,
      title: "تم استلام أمر شراء",
      message: `تم استلام ${po.itemSummary} (${po.quantity} وحدة) من ${po.supplierName}.`,
      type: "success",
      createdAt: "الآن",
      read: false,
      link: "/admin/procurement",
    });
  }
  await writeErpDb(db);
  await appendAuditLog({
    actor: session.name,
    role: session.role,
    action: "تحديث أمر شراء",
    module: "المشتريات والموردون",
    details: `تغيير حالة ${po.id} إلى ${po.status}`,
  });
  return NextResponse.json({ purchaseOrder: po });
}
