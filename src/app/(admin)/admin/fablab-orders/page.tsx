"use client";

import React, { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { StatCard } from "@/components/ui/StatCard";
import { Boxes, CheckCircle2, Clock, Download, Printer } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { exportToCsv } from "@/lib/export";
import type { FablabOrder } from "@/lib/erp-db";

const STATUS_OPTIONS: FablabOrder["status"][] = [
  "قيد المراجعة",
  "قيد التصنيع",
  "جاهز للتسليم",
  "مكتمل",
];

const SERVICE_LABEL: Record<FablabOrder["service"], string> = {
  "3dp": "طباعة 3D",
  cnc: "حفر CNC",
  laser: "قص بالليزر",
};

export default function FablabOrdersPage() {
  const [orders, setOrders] = useState<FablabOrder[]>([]);
  const [filterStatus, setFilterStatus] = useState("الكل");

  const loadData = async () => {
    const res = await fetch("/api/erp/fablab-orders");
    if (!res.ok) return;
    const data = (await res.json()) as { orders: FablabOrder[] };
    setOrders(data.orders);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/erp/fablab-orders")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setOrders(data.orders);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = orders.filter(
    (o) => filterStatus === "الكل" || o.status === filterStatus
  );

  const handleStatusChange = async (
    id: string,
    status: FablabOrder["status"]
  ) => {
    await fetch("/api/erp/fablab-orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await loadData();
  };

  const handleExport = () => {
    exportToCsv(
      "techforge-fablab-orders.csv",
      ["رقم الطلب", "العميل", "الهاتف", "الخدمة", "المادة", "الملف", "الكمية", "السعر التقديري", "الحالة"],
      filtered.map((o) => [
        o.id,
        o.customerName,
        o.customerPhone,
        SERVICE_LABEL[o.service],
        o.material,
        o.fileName,
        o.qty,
        o.estimatedPrice,
        o.status,
      ])
    );
  };

  return (
    <div className="space-y-8 text-right">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-obsidian-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Printer className="w-7 h-7 text-laser-amber" />
            طلبات التصنيع FabLab
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            استقبال طلبات التصنيع الرقمي من البوابة العامة وتتبع مراحل التنفيذ والتسليم.
          </p>
        </div>

        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-obsidian-700 bg-obsidian-900 text-gray-300 hover:text-white text-xs font-semibold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          تصدير CSV
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard
          title="إجمالي الطلبات"
          value={`${orders.length}`}
          icon={Boxes}
          themeColor="amber"
        />
        <StatCard
          title="قيد المراجعة / التصنيع"
          value={`${orders.filter((o) => o.status === "قيد المراجعة" || o.status === "قيد التصنيع").length}`}
          icon={Clock}
          themeColor="cyan"
        />
        <StatCard
          title="جاهز / مكتمل"
          value={`${orders.filter((o) => o.status === "جاهز للتسليم" || o.status === "مكتمل").length}`}
          icon={CheckCircle2}
          themeColor="emerald"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {["الكل", ...STATUS_OPTIONS].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={cn(
              "px-3.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors",
              filterStatus === status
                ? "bg-laser-amber/15 border-laser-amber text-laser-amber"
                : "border-obsidian-800 text-gray-400 hover:text-white"
            )}
          >
            {status}
          </button>
        ))}
      </div>

      <GlassCard className="p-0 overflow-hidden" hoverable={false}>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>رقم الطلب</th>
                <th>العميل</th>
                <th>الخدمة والمادة</th>
                <th>الملف والأبعاد</th>
                <th>الكمية</th>
                <th>التكلفة التقديرية</th>
                <th>تحديث الحالة</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td className="font-mono text-laser-amber">{o.id}</td>
                  <td>
                    <div className="font-bold text-white">{o.customerName}</div>
                    <div className="text-[11px] text-gray-500 font-mono" dir="ltr">
                      {o.customerPhone}
                    </div>
                  </td>
                  <td>
                    <div className="text-white font-semibold">{SERVICE_LABEL[o.service]}</div>
                    <div className="text-[11px] text-gray-400">{o.material}</div>
                  </td>
                  <td>
                    <div className="font-mono text-xs text-cyber-cyan">{o.fileName}</div>
                    <div className="font-mono text-[11px] text-gray-500">
                      {o.dimensions.x}×{o.dimensions.y}×{o.dimensions.z} mm
                    </div>
                  </td>
                  <td className="font-mono text-gray-300">{o.qty}</td>
                  <td className="font-mono font-bold text-emerald-glow">
                    {formatCurrency(o.estimatedPrice)}
                  </td>
                  <td>
                    <select
                      value={o.status}
                      onChange={(e) =>
                        handleStatusChange(o.id, e.target.value as FablabOrder["status"])
                      }
                      className="text-xs py-1.5 px-2.5"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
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
