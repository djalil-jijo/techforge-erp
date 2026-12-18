"use client";

import React, { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { StatCard } from "@/components/ui/StatCard";
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Plus,
  Printer,
  Receipt,
  TrendingUp,
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { exportToCsv } from "@/lib/export";
import type { Invoice } from "@/lib/erp-db";

export default function AccountingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [defaultTaxRate, setDefaultTaxRate] = useState(19);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const [clientName, setClientName] = useState("");
  const [clientType, setClientType] = useState<Invoice["clientType"]>("عميل FabLab");
  const [description, setDescription] = useState("");
  const [qty, setQty] = useState(1);
  const [unitPrice, setUnitPrice] = useState(5000);
  const [discount, setDiscount] = useState(0);

  const loadData = async () => {
    const res = await fetch("/api/erp/accounting");
    if (!res.ok) return;
    const data = (await res.json()) as {
      invoices: Invoice[];
      defaultTaxRate: number;
    };
    setInvoices(data.invoices);
    setDefaultTaxRate(data.defaultTaxRate);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/erp/accounting")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) {
          setInvoices(data.invoices);
          setDefaultTaxRate(data.defaultTaxRate);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const paidTotal = invoices
    .filter((i) => i.status === "مدفوعة")
    .reduce((s, i) => s + i.totalAmount, 0);
  const unpaidTotal = invoices
    .filter((i) => i.status !== "مدفوعة")
    .reduce((s, i) => s + i.totalAmount, 0);

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/erp/accounting", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientName,
        clientType,
        items: [{ description, qty, unitPrice }],
        taxRate: defaultTaxRate,
        discount,
      }),
    });
    setClientName("");
    setDescription("");
    setShowCreate(false);
    await loadData();
  };

  const handleMarkPaid = async (id: string) => {
    await fetch("/api/erp/accounting", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "مدفوعة" }),
    });
    await loadData();
  };

  const handleExport = () => {
    exportToCsv(
      "techforge-invoices.csv",
      ["رقم الفاتورة", "العميل", "النوع", "تاريخ الإصدار", "الاستحقاق", "الضريبة %", "الخصم", "الإجمالي", "الحالة"],
      invoices.map((i) => [
        i.id,
        i.clientName,
        i.clientType,
        i.issuedAt,
        i.dueAt,
        i.taxRate,
        i.discount,
        i.totalAmount,
        i.status,
      ])
    );
  };

  return (
    <div className="space-y-8 text-right">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-obsidian-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Receipt className="w-7 h-7 text-emerald-glow" />
            الفوترة والمحاسبة
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            إصدار الفواتير الضريبية (TVA)، تتبع المستحقات، والطباعة الرسمية.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-obsidian-700 bg-obsidian-900 text-gray-300 hover:text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            تصدير CSV
          </button>
          <button
            onClick={() => setShowCreate((v) => !v)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-glow text-obsidian-950 font-bold text-xs hover:bg-emerald-glow/90 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            إصدار فاتورة جديدة
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard
          title="الفواتير المحصّلة"
          value={formatCurrency(paidTotal)}
          icon={TrendingUp}
          themeColor="emerald"
        />
        <StatCard
          title="مستحقات قيد التحصيل"
          value={formatCurrency(unpaidTotal)}
          icon={FileSpreadsheet}
          themeColor="amber"
        />
        <StatCard
          title="نسبة الضريبة الافتراضية"
          value={`${defaultTaxRate}%`}
          icon={Receipt}
          themeColor="cyan"
        />
      </div>

      {showCreate && (
        <GlassCard className="p-6" hoverable={false}>
          <h3 className="text-sm font-bold text-white mb-4">إصدار فاتورة جديدة</h3>
          <form onSubmit={handleCreateInvoice} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <input
              type="text"
              placeholder="اسم العميل / الطالب"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              required
            />
            <select
              value={clientType}
              onChange={(e) =>
                setClientType(e.target.value as Invoice["clientType"])
              }
            >
              <option value="عميل FabLab">عميل FabLab</option>
              <option value="طالب">طالب</option>
              <option value="متجر">متجر</option>
            </select>
            <input
              type="text"
              placeholder="وصف الخدمة أو المنتج"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
            <input
              type="number"
              min={1}
              placeholder="الكمية"
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
            />
            <input
              type="number"
              min={0}
              placeholder="سعر الوحدة (دج)"
              value={unitPrice}
              onChange={(e) => setUnitPrice(Number(e.target.value))}
            />
            <input
              type="number"
              min={0}
              placeholder="الخصم (دج)"
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
            />
            <div className="md:col-span-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 rounded-lg border border-obsidian-700 text-gray-400 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-emerald-glow text-obsidian-950 font-bold cursor-pointer"
              >
                إنشاء الفاتورة
              </button>
            </div>
          </form>
        </GlassCard>
      )}

      {selectedInvoice && (
        <GlassCard className="p-6 border-cyber-cyan/40" hoverable={false}>
          <div className="flex items-center justify-between border-b border-obsidian-800 pb-4 mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">
                معاينة الفاتورة {selectedInvoice.id}
              </h3>
              <p className="text-xs text-gray-400">
                العميل: {selectedInvoice.clientName} ({selectedInvoice.clientType})
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyber-cyan text-obsidian-950 font-bold text-xs cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                طباعة / PDF
              </button>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="px-3 py-1.5 rounded-lg border border-obsidian-700 text-xs text-gray-400 cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
          <div className="space-y-2 text-xs">
            {selectedInvoice.items.map((item, idx) => (
              <div
                key={idx}
                className="flex justify-between py-2 border-b border-obsidian-800/50"
              >
                <span className="text-gray-200">
                  {item.description} × {item.qty}
                </span>
                <span className="font-mono text-white">
                  {formatCurrency(item.qty * item.unitPrice)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-2 text-gray-400">
              <span>الضريبة ({selectedInvoice.taxRate}%) والخصم</span>
              <span className="font-mono">-{formatCurrency(selectedInvoice.discount)}</span>
            </div>
            <div className="flex justify-between pt-2 text-sm font-bold text-emerald-glow">
              <span>الإجمالي المستحق</span>
              <span className="font-mono">
                {formatCurrency(selectedInvoice.totalAmount)}
              </span>
            </div>
          </div>
        </GlassCard>
      )}

      <GlassCard className="p-0 overflow-hidden" hoverable={false}>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>رقم الفاتورة</th>
                <th>العميل</th>
                <th>الإصدار</th>
                <th>الضريبة</th>
                <th>الإجمالي</th>
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="font-mono text-cyber-cyan">{inv.id}</td>
                  <td>
                    <div className="font-bold text-white">{inv.clientName}</div>
                    <div className="text-[11px] text-gray-500">{inv.clientType}</div>
                  </td>
                  <td className="font-mono text-xs text-gray-400">{inv.issuedAt}</td>
                  <td className="font-mono text-gray-300">{inv.taxRate}%</td>
                  <td className="font-mono font-bold text-white">
                    {formatCurrency(inv.totalAmount)}
                  </td>
                  <td>
                    <span
                      className={cn(
                        "px-2.5 py-1 rounded-full text-[11px] font-bold",
                        inv.status === "مدفوعة"
                          ? "bg-emerald-glow/15 text-emerald-glow"
                          : "bg-laser-amber/15 text-laser-amber"
                      )}
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-obsidian-700 text-gray-300 hover:text-white text-xs cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      معاينة
                    </button>
                    {inv.status !== "مدفوعة" && (
                      <button
                        onClick={() => handleMarkPaid(inv.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-glow/10 text-emerald-glow hover:bg-emerald-glow/20 text-xs font-bold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        تحصيل
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
