"use client";

import React, { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { StatCard } from "@/components/ui/StatCard";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Download,
  Plus,
  Users,
  XCircle,
  CalendarOff,
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { exportToCsv } from "@/lib/export";
import type { LeaveRequest, PayrollRecord } from "@/lib/erp-db";

export default function HrPayrollPage() {
  const [payroll, setPayroll] = useState<PayrollRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [tab, setTab] = useState<"payroll" | "leaves">("payroll");
  const [showAddPayroll, setShowAddPayroll] = useState(false);

  const [employeeName, setEmployeeName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [contractType, setContractType] = useState<PayrollRecord["contractType"]>("دائم");
  const [baseSalary, setBaseSalary] = useState(50000);
  const [hoursWorked, setHoursWorked] = useState(0);
  const [hourlyRate] = useState(1200);
  const [bonus, setBonus] = useState(0);

  const loadData = async () => {
    const res = await fetch("/api/erp/hr");
    if (!res.ok) return;
    const data = (await res.json()) as {
      payroll: PayrollRecord[];
      leaves: LeaveRequest[];
    };
    setPayroll(data.payroll);
    setLeaves(data.leaves);
  };

  useEffect(() => {
    let active = true;
    fetch("/api/erp/hr")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) {
          setPayroll(data.payroll);
          setLeaves(data.leaves);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const calcNet = (p: PayrollRecord) =>
    p.baseSalary + p.hoursWorked * p.hourlyRate + p.bonus - p.deductions;

  const totalPayroll = payroll.reduce((sum, p) => sum + calcNet(p), 0);
  const pendingCount = payroll.filter((p) => p.status === "معلق").length;
  const pendingLeaves = leaves.filter((l) => l.status === "قيد المراجعة").length;

  const handleTogglePayrollStatus = async (record: PayrollRecord) => {
    const nextStatus = record.status === "مدفوع" ? "معلق" : "مدفوع";
    await fetch("/api/erp/hr", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "payroll", id: record.id, status: nextStatus }),
    });
    await loadData();
  };

  const handleLeaveDecision = async (
    id: string,
    status: LeaveRequest["status"]
  ) => {
    await fetch("/api/erp/hr", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "leave", id, status }),
    });
    await loadData();
  };

  const handleAddPayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/erp/hr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "payroll",
        data: {
          employeeName,
          roleTitle,
          contractType,
          baseSalary,
          hoursWorked,
          hourlyRate,
          bonus,
        },
      }),
    });
    setEmployeeName("");
    setRoleTitle("");
    setShowAddPayroll(false);
    await loadData();
  };

  const handleExport = () => {
    exportToCsv(
      "techforge-payroll.csv",
      ["المعرف", "الموظف", "المنصب", "العقد", "الأساسي", "الساعات الإضافية", "المكافأة", "الخصم", "الصافي", "الحالة"],
      payroll.map((p) => [
        p.id,
        p.employeeName,
        p.roleTitle,
        p.contractType,
        p.baseSalary,
        p.hoursWorked * p.hourlyRate,
        p.bonus,
        p.deductions,
        calcNet(p),
        p.status,
      ])
    );
  };

  return (
    <div className="space-y-8 text-right">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-obsidian-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Briefcase className="w-7 h-7 text-cyber-cyan" />
            الموارد البشرية والرواتب
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            إدارة عقود الأساتذة والموظفين، كشوف الرواتب الشهرية، وطلبات الإجازات.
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
            onClick={() => setShowAddPayroll((v) => !v)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyber-cyan text-obsidian-950 font-bold text-xs hover:bg-cyber-cyan/90 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            إضافة كشف راتب
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard
          title="إجمالي كتلة الرواتب"
          value={formatCurrency(totalPayroll)}
          icon={Briefcase}
          themeColor="cyan"
        />
        <StatCard
          title="رواتب قيد الانتظار"
          value={`${pendingCount}`}
          icon={Clock}
          themeColor="amber"
        />
        <StatCard
          title="طلبات إجازة للمراجعة"
          value={`${pendingLeaves}`}
          icon={CalendarOff}
          themeColor="purple"
        />
      </div>

      {showAddPayroll && (
        <GlassCard className="p-6" hoverable={false}>
          <h3 className="text-sm font-bold text-white mb-4">إضافة كشف راتب جديد</h3>
          <form onSubmit={handleAddPayroll} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <input
              type="text"
              placeholder="اسم الموظف / الأستاذ"
              value={employeeName}
              onChange={(e) => setEmployeeName(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="المسمى الوظيفي"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              required
            />
            <select
              value={contractType}
              onChange={(e) =>
                setContractType(e.target.value as PayrollRecord["contractType"])
              }
            >
              <option value="دائم">دائم</option>
              <option value="متعاقد">متعاقد</option>
              <option value="بالساعة">بالساعة</option>
            </select>
            <input
              type="number"
              placeholder="الراتب الأساسي (دج)"
              value={baseSalary}
              onChange={(e) => setBaseSalary(Number(e.target.value))}
            />
            <input
              type="number"
              placeholder="ساعات إضافية"
              value={hoursWorked}
              onChange={(e) => setHoursWorked(Number(e.target.value))}
            />
            <input
              type="number"
              placeholder="مكافأة (دج)"
              value={bonus}
              onChange={(e) => setBonus(Number(e.target.value))}
            />
            <div className="md:col-span-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddPayroll(false)}
                className="px-4 py-2 rounded-lg border border-obsidian-700 text-gray-400 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-emerald-glow text-obsidian-950 font-bold cursor-pointer"
              >
                حفظ الكشف
              </button>
            </div>
          </form>
        </GlassCard>
      )}

      <div className="flex gap-2">
        <button
          onClick={() => setTab("payroll")}
          className={cn(
            "px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all",
            tab === "payroll"
              ? "bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan"
              : "border-obsidian-800 text-gray-400 hover:text-white"
          )}
        >
          <Users className="w-3.5 h-3.5 inline ml-1.5" />
          كشوف الرواتب ({payroll.length})
        </button>
        <button
          onClick={() => setTab("leaves")}
          className={cn(
            "px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all",
            tab === "leaves"
              ? "bg-neon-purple/15 border-neon-purple text-neon-purple"
              : "border-obsidian-800 text-gray-400 hover:text-white"
          )}
        >
          <CalendarOff className="w-3.5 h-3.5 inline ml-1.5" />
          طلبات الإجازات ({leaves.length})
        </button>
      </div>

      {tab === "payroll" ? (
        <GlassCard className="p-0 overflow-hidden" hoverable={false}>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>الموظف</th>
                  <th>العقد</th>
                  <th>الأساسي</th>
                  <th>الساعات الإضافية</th>
                  <th>المكافآت / الخصم</th>
                  <th>الصافي</th>
                  <th>الحالة</th>
                  <th>الإجراء</th>
                </tr>
              </thead>
              <tbody>
                {payroll.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="font-bold text-white">{p.employeeName}</div>
                      <div className="text-[11px] text-gray-500">{p.roleTitle}</div>
                    </td>
                    <td className="text-gray-300">{p.contractType}</td>
                    <td className="font-mono text-gray-300">{formatCurrency(p.baseSalary)}</td>
                    <td className="font-mono text-gray-300">
                      {p.hoursWorked} س ({formatCurrency(p.hoursWorked * p.hourlyRate)})
                    </td>
                    <td className="font-mono text-xs">
                      <span className="text-emerald-glow">+{p.bonus}</span> /{" "}
                      <span className="text-neon-red">-{p.deductions}</span>
                    </td>
                    <td className="font-mono font-bold text-cyber-cyan">
                      {formatCurrency(calcNet(p))}
                    </td>
                    <td>
                      <span
                        className={cn(
                          "px-2.5 py-1 rounded-full text-[11px] font-bold",
                          p.status === "مدفوع"
                            ? "bg-emerald-glow/15 text-emerald-glow"
                            : "bg-laser-amber/15 text-laser-amber"
                        )}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => handleTogglePayrollStatus(p)}
                        className="px-3 py-1 rounded-lg border border-obsidian-700 hover:border-cyber-cyan text-xs text-gray-300 hover:text-cyber-cyan cursor-pointer"
                      >
                        {p.status === "مدفوع" ? "إلغاء الصرف" : "اعتماد وصرف"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      ) : (
        <GlassCard className="p-0 overflow-hidden" hoverable={false}>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>الموظف</th>
                  <th>النوع</th>
                  <th>الفترة</th>
                  <th>المدة</th>
                  <th>السبب</th>
                  <th>الحالة</th>
                  <th>الإجراء</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((l) => (
                  <tr key={l.id}>
                    <td className="font-bold text-white">{l.employeeName}</td>
                    <td className="text-gray-300">{l.leaveType}</td>
                    <td className="font-mono text-xs text-gray-400">
                      {l.startDate} ← {l.endDate}
                    </td>
                    <td className="font-mono text-gray-300">{l.days} يوم</td>
                    <td className="text-gray-400 text-xs">{l.reason}</td>
                    <td>
                      <span
                        className={cn(
                          "px-2.5 py-1 rounded-full text-[11px] font-bold",
                          l.status === "موافق عليها"
                            ? "bg-emerald-glow/15 text-emerald-glow"
                            : l.status === "مرفوضة"
                            ? "bg-neon-red/15 text-neon-red"
                            : "bg-laser-amber/15 text-laser-amber"
                        )}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="flex items-center gap-2">
                      <button
                        onClick={() => handleLeaveDecision(l.id, "موافق عليها")}
                        className="p-1.5 rounded-lg bg-emerald-glow/10 text-emerald-glow hover:bg-emerald-glow/20 cursor-pointer"
                        title="موافقة"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleLeaveDecision(l.id, "مرفوضة")}
                        className="p-1.5 rounded-lg bg-neon-red/10 text-neon-red hover:bg-neon-red/20 cursor-pointer"
                        title="رفض"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
