"use client";

import React, { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { StatCard } from "@/components/ui/StatCard";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Plus,
  Thermometer,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { MachineTelemetry } from "@/lib/erp-db";

export default function MachinesTelemetryPage() {
  const [machines, setMachines] = useState<MachineTelemetry[]>([]);

  const loadMachines = async () => {
    const res = await fetch("/api/erp/machines");
    if (!res.ok) return;
    const data = (await res.json()) as { machines: MachineTelemetry[] };
    setMachines(data.machines);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/erp/machines")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setMachines(data.machines);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAction = async (
    id: string,
    action: "add_hours" | "maintain"
  ) => {
    await fetch("/api/erp/machines", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action, hours: 15 }),
    });
    await loadMachines();
  };

  const needsMaintenanceCount = machines.filter(
    (m) =>
      m.status === "يحتاج صيانة" ||
      m.hoursSinceMaintenance >= m.maintenanceIntervalHours
  ).length;

  return (
    <div className="space-y-8 text-right">
      <div className="border-b border-obsidian-800 pb-6">
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <Cpu className="w-7 h-7 text-cyber-cyan" />
          مراقبة الآلات والصيانة التنبؤية
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          تتبع ساعات تشغيل طابعات 3D وآلات CNC والليزر مع تنبيهات الصيانة الوقائية التلقائية.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard
          title="إجمالي آلات المختبر"
          value={`${machines.length}`}
          icon={Cpu}
          themeColor="cyan"
        />
        <StatCard
          title="آلات جاهزة / تعمل"
          value={`${machines.length - needsMaintenanceCount}`}
          icon={Activity}
          themeColor="emerald"
        />
        <StatCard
          title="تنبيهات صيانة نشطة"
          value={`${needsMaintenanceCount}`}
          icon={AlertTriangle}
          themeColor="amber"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {machines.map((m) => {
          const pct = Math.min(
            100,
            Math.round((m.hoursSinceMaintenance / m.maintenanceIntervalHours) * 100)
          );
          const isAlert = pct >= 95 || m.status === "يحتاج صيانة";

          return (
            <GlassCard
              key={m.id}
              glowColor={isAlert ? "amber" : "cyan"}
              className="p-6 space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-mono text-gray-500">{m.id} · {m.type}</span>
                  <h3 className="text-base font-bold text-white mt-0.5">{m.name}</h3>
                </div>
                <span
                  className={cn(
                    "px-2.5 py-1 rounded-full text-[11px] font-bold",
                    m.status === "يحتاج صيانة"
                      ? "bg-laser-amber/15 text-laser-amber"
                      : m.status === "يعمل"
                      ? "bg-cyber-cyan/15 text-cyber-cyan"
                      : "bg-emerald-glow/15 text-emerald-glow"
                  )}
                >
                  {m.status}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">عداد الصيانة الوقائية</span>
                  <span className="font-mono text-white">
                    {m.hoursSinceMaintenance} / {m.maintenanceIntervalHours} ساعة ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-obsidian-900 overflow-hidden border border-obsidian-800">
                  <div
                    className={cn(
                      "h-full transition-all duration-300",
                      isAlert ? "bg-laser-amber" : "bg-cyber-cyan"
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[11px] text-gray-400 pt-1">
                <div className="flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-cyber-cyan" />
                  <span className="font-mono">{m.temperature}</span>
                </div>
                <div>
                  الإجمالي: <span className="font-mono text-white">{m.totalLifetimeHours} س</span>
                </div>
                <div>
                  آخر صيانة: <span className="font-mono">{m.lastMaintenance}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-obsidian-800/70">
                <button
                  onClick={() => handleAction(m.id, "add_hours")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-obsidian-700 text-xs text-gray-300 hover:text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  محاكاة +15 ساعة
                </button>
                <button
                  onClick={() => handleAction(m.id, "maintain")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-glow/15 text-emerald-glow hover:bg-emerald-glow/25 text-xs font-bold cursor-pointer"
                >
                  {isAlert ? <Wrench className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  تسجيل صيانة
                </button>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
