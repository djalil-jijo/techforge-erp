import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/api-auth";
import { readErpDb } from "@/lib/erp-db";

export async function POST(request: NextRequest) {
  const session = await requireRole(["admin", "teacher", "portal"]);
  if (!session) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }

  const body = (await request.json()) as { prompt?: string };
  const prompt = (body.prompt || "").trim().toLowerCase();
  const db = await readErpDb();

  const machinesNeedingCare = (db.machines || []).filter(
    (m) =>
      m.status === "يحتاج صيانة" ||
      m.hoursSinceMaintenance >= m.maintenanceIntervalHours
  );
  const pendingFablab = db.fablabOrders.filter(
    (o) => o.status === "قيد المراجعة" || o.status === "قيد التصنيع"
  );
  const unpaidInvoices = db.invoices.filter((i) => i.status !== "مدفوعة");
  const pendingPayroll = db.payroll.filter((p) => p.status === "معلق");

  let reply = "";

  if (prompt.includes("صيانة") || prompt.includes("آل") || prompt.includes("طابع")) {
    reply =
      machinesNeedingCare.length > 0
        ? `تحتاج ${machinesNeedingCare.length} آلات إلى صيانة قريبة: ${machinesNeedingCare
            .map((m) => `${m.name} (${m.hoursSinceMaintenance}/${m.maintenanceIntervalHours} ساعة)`)
            .join("، ")}. يُنصح بفحص الفوهات ومحاور الحركة قبل تشغيل طلبات جديدة.`
        : "جميع آلات المختبر تعمل ضمن النطاق الآمن حالياً ولا توجد تنبيهات صيانة متأخرة.";
  } else if (prompt.includes("مالي") || prompt.includes("فواتير") || prompt.includes("رواتب") || prompt.includes("أرباح")) {
    const unpaidSum = unpaidInvoices.reduce((s, i) => s + i.totalAmount, 0);
    reply = `ملخص الوضع المالي الحالي: لديك ${unpaidInvoices.length} فواتير غير محصلة بقيمة ${unpaidSum.toLocaleString()} دج، و${pendingPayroll.length} كشف راتب بانتظار الاعتماد في قسم الموارد البشرية.`;
  } else if (prompt.includes("fablab") || prompt.includes("طلب") || prompt.includes("تصنيع")) {
    reply = `يوجد حالياً ${pendingFablab.length} طلبات تصنيع نشطة في FabLab (${pendingFablab
      .map((o) => `${o.id} - ${o.customerName}`)
      .join("، ")}).`;
  } else if (prompt.includes("arduino") || prompt.includes("مشروع") || prompt.includes("روبوت")) {
    reply =
      "لاقتراح مشروع روبوتيك متكامل بالمكونات المتوفرة في مخزون TechForge: استخدم ESP32 أو Arduino Uno مع حساسات Ultrasonic HC-SR04 وهيكل مطبوع بـ PLA (تكلفة تقديرية منخفضة ومناسب لورشات المستوى 2 و3).";
  } else {
    reply = `مرحباً ${session.name}! إليك نظرة سريعة على النظام: ${pendingFablab.length} طلبات FabLab نشطة، ${machinesNeedingCare.length} تنبيه صيانة للآلات، و${unpaidInvoices.length} فواتير قيد التحصيل. اسألني عن الصيانة، المالية، طلبات FabLab، أو أفكار مشاريع الروبوتيك.`;
  }

  return NextResponse.json({ reply });
}
