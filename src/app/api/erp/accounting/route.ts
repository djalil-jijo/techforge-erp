import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { appendAuditLog, Invoice, InvoiceItem, readErpDb, writeErpDb } from "@/lib/erp-db";

export async function GET() {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const db = await readErpDb();
  return NextResponse.json({
    invoices: db.invoices,
    defaultTaxRate: db.settings.taxRate,
  });
}

export async function POST(request: NextRequest) {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await request.json()) as {
    clientName: string;
    clientType: Invoice["clientType"];
    items: InvoiceItem[];
    taxRate: number;
    discount: number;
    dueAt?: string;
  };
  const db = await readErpDb();
  const subtotal = (body.items || []).reduce(
    (sum, item) => sum + Number(item.qty) * Number(item.unitPrice),
    0
  );
  const taxRate = Number(body.taxRate ?? db.settings.taxRate);
  const discount = Number(body.discount || 0);
  const taxable = Math.max(0, subtotal - discount);
  const totalAmount = Math.round(taxable + (taxable * taxRate) / 100);

  const invoice: Invoice = {
    id: `INV-2026-${String(101 + db.invoices.length)}`,
    clientName: body.clientName || "عميل",
    clientType: body.clientType || "عميل FabLab",
    issuedAt: new Date().toISOString().slice(0, 10),
    dueAt: body.dueAt || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    items: body.items || [],
    taxRate,
    discount,
    totalAmount,
    status: "غير مدفوعة",
  };

  db.invoices.unshift(invoice);
  await writeErpDb(db);
  await appendAuditLog({
    actor: session.name,
    role: session.role,
    action: "إصدار فاتورة",
    module: "الفوترة والمحاسبة",
    details: `إصدار الفاتورة ${invoice.id} للعميل ${invoice.clientName} بقيمة ${invoice.totalAmount} دج`,
  });
  return NextResponse.json({ invoice }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await requireRole(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }
  const body = (await request.json()) as {
    id: string;
    status: Invoice["status"];
  };
  const db = await readErpDb();
  const invoice = db.invoices.find((inv) => inv.id === body.id);
  if (!invoice) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  invoice.status = body.status;
  await writeErpDb(db);
  await appendAuditLog({
    actor: session.name,
    role: session.role,
    action: "تحديث حالة فاتورة",
    module: "الفوترة والمحاسبة",
    details: `تحديث الفاتورة ${invoice.id} إلى ${invoice.status}`,
  });
  return NextResponse.json({ invoice });
}
