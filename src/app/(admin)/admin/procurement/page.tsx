"use client";

import React, { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { StatCard } from "@/components/ui/StatCard";
import {
  Building2,
  CheckCircle2,
  Download,
  PackageCheck,
  Plus,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { exportToCsv } from "@/lib/export";
import type { PurchaseOrder, Supplier } from "@/lib/erp-db";

export default function ProcurementPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [showNewPo, setShowNewPo] = useState(false);

  const [supplierId, setSupplierId] = useState("");
  const [itemSummary, setItemSummary] = useState("");
  const [quantity, setQuantity] = useState(10);
  const [unitPrice, setUnitPrice] = useState(2500);

  const loadData = async () => {
    const res = await fetch("/api/erp/procurement");
    if (!res.ok) return;
    const data = (await res.json()) as {
      suppliers: Supplier[];
      purchaseOrders: PurchaseOrder[];
    };
    setSuppliers(data.suppliers);
    setOrders(data.purchaseOrders);
    if (!supplierId && data.suppliers.length > 0) {
      setSupplierId(data.suppliers[0].id);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/erp/procurement")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) {
          setSuppliers(data.suppliers);
          setOrders(data.purchaseOrders);
          if (data.suppliers.length > 0) {
            setSupplierId(data.suppliers[0].id);
          }
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const totalSpent = orders.reduce((s, o) => s + o.totalAmount, 0);
  const receivedCount = orders.filter((o) => o.status === "تم الاستلام").length;

  const handleCreatePo = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/erp/procurement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "po",
        data: { supplierId, itemSummary, quantity, unitPrice },
      }),
    });
    setItemSummary("");
    setShowNewPo(false);
    await loadData();
  };

  const handleReceivePo = async (id: string) => {
    await fetch("/api/erp/procurement", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "تم الاستلام" }),
    });
    await loadData();
  };

  const handleExport = () => {
    exportToCsv(
      "techforge-purchase-orders.csv",
      ["رقم الأمر", "المورد", "المواد", "الكمية", "سعر الوحدة", "الإجمالي", "التاريخ", "الحالة"],
      orders.map((o) => [
        o.id,
        o.supplierName,
        o.itemSummary,
        o.quantity,
        o.unitPrice,
        o.totalAmount,
        o.orderDate,
        o.status,
      ])
    );
  };

  return (
    <div className="space-y-8 text-right">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-obsidian-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Truck className="w-7 h-7 text-laser-amber" />
            المشتريات والموردون
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            دليل الموردين المعتمدين، إصدار أوامر الشراء، وتتبع استلام المواد الخام والمعدات.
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
            onClick={() => setShowNewPo((v) => !v)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-laser-amber text-obsidian-950 font-bold text-xs hover:bg-laser-amber/90 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            أمر شراء جديد
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard
          title="إجمالي المشتريات"
          value={formatCurrency(totalSpent)}
          icon={ShoppingCart}
          themeColor="amber"
        />
        <StatCard
          title="الموردون المعتمدون"
          value={`${suppliers.length}`}
          icon={Building2}
          themeColor="cyan"
        />
        <StatCard
          title="أوامر مستلمة"
          value={`${receivedCount} / ${orders.length}`}
          icon={PackageCheck}
          themeColor="emerald"
        />
      </div>

      {showNewPo && (
        <GlassCard className="p-6" hoverable={false}>
          <h3 className="text-sm font-bold text-white mb-4">إنشاء أمر شراء جديد</h3>
          <form onSubmit={handleCreatePo} className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="وصف المواد / المعدات"
              value={itemSummary}
              onChange={(e) => setItemSummary(e.target.value)}
              required
            />
            <input
              type="number"
              min={1}
              placeholder="الكمية"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              required
            />
            <input
              type="number"
              min={0}
              placeholder="سعر الوحدة (دج)"
              value={unitPrice}
              onChange={(e) => setUnitPrice(Number(e.target.value))}
              required
            />
            <div className="md:col-span-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewPo(false)}
                className="px-4 py-2 rounded-lg border border-obsidian-700 text-gray-400 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-laser-amber text-obsidian-950 font-bold cursor-pointer"
              >
                تأكيد وإرسال الأمر
              </button>
            </div>
          </form>
        </GlassCard>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {suppliers.map((s) => (
          <GlassCard key={s.id} className="p-5 space-y-2" glowColor="cyan">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-white text-sm">{s.name}</h3>
                <p className="text-xs text-cyber-cyan">{s.category}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-mono text-laser-amber">
                <Star className="w-3.5 h-3.5 fill-laser-amber" />
                {s.rating}
              </span>
            </div>
            <div className="text-xs text-gray-400 pt-2 space-y-1">
              <div>المدينة: {s.city}</div>
              <div dir="ltr" className="text-right font-mono">{s.phone}</div>
              <div dir="ltr" className="text-right font-mono text-gray-500">{s.email}</div>
            </div>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="p-0 overflow-hidden" hoverable={false}>
        <div className="px-6 py-4 border-b border-obsidian-800 flex items-center justify-between">
          <h3 className="font-bold text-white text-sm">سجل أوامر الشراء</h3>
        </div>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>رقم الأمر</th>
                <th>المورد</th>
                <th>البنود</th>
                <th>الكمية</th>
                <th>الإجمالي</th>
                <th>التاريخ</th>
                <th>الحالة</th>
                <th>إجراء</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="font-mono text-cyber-cyan">{o.id}</td>
                  <td className="text-white font-semibold">{o.supplierName}</td>
                  <td className="text-gray-300">{o.itemSummary}</td>
                  <td className="font-mono text-gray-300">{o.quantity}</td>
                  <td className="font-mono font-bold text-white">
                    {formatCurrency(o.totalAmount)}
                  </td>
                  <td className="font-mono text-xs text-gray-400">{o.orderDate}</td>
                  <td>
                    <span
                      className={cn(
                        "px-2.5 py-1 rounded-full text-[11px] font-bold",
                        o.status === "تم الاستلام"
                          ? "bg-emerald-glow/15 text-emerald-glow"
                          : "bg-laser-amber/15 text-laser-amber"
                      )}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td>
                    {o.status !== "تم الاستلام" ? (
                      <button
                        onClick={() => handleReceivePo(o.id)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-glow/10 text-emerald-glow hover:bg-emerald-glow/20 text-xs font-bold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        تأكيد الاستلام
                      </button>
                    ) : (
                      <span className="text-xs text-gray-500">مكتمل</span>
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
