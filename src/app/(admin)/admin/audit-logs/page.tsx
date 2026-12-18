"use client";

import React, { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Download, History, Search } from "lucide-react";
import { exportToCsv } from "@/lib/export";
import type { AuditLogEntry } from "@/lib/erp-db";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/erp/audit-logs")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setLogs(data.auditLogs);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = logs.filter(
    (l) =>
      l.actor.toLowerCase().includes(query.toLowerCase()) ||
      l.action.toLowerCase().includes(query.toLowerCase()) ||
      l.module.toLowerCase().includes(query.toLowerCase()) ||
      l.details.toLowerCase().includes(query.toLowerCase())
  );

  const handleExport = () => {
    exportToCsv(
      "techforge-audit-logs.csv",
      ["المعرف", "التوقيت", "المستخدم", "الدور", "الوحدة", "الإجراء", "التفاصيل"],
      filtered.map((l) => [
        l.id,
        l.timestamp,
        l.actor,
        l.role,
        l.module,
        l.action,
        l.details,
      ])
    );
  };

  return (
    <div className="space-y-8 text-right">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-obsidian-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <History className="w-7 h-7 text-neon-purple" />
            سجل التدقيق والعمليات (Audit Logs)
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            تتبع جميع الحركات المالية، الإدارية، وعمليات الدخول والتعديل في النظام.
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

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-gray-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث بالمستخدم، الوحدة، أو التفاصيل..."
          className="w-full pr-10 text-xs"
        />
      </div>

      <GlassCard className="p-0 overflow-hidden" hoverable={false}>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>التوقيت</th>
                <th>المستخدم</th>
                <th>الوحدة</th>
                <th>الإجراء</th>
                <th>التفاصيل</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => (
                <tr key={log.id}>
                  <td className="font-mono text-xs text-gray-400" dir="ltr">
                    {log.timestamp}
                  </td>
                  <td>
                    <span className="font-bold text-white">{log.actor}</span>{" "}
                    <span className="text-[10px] font-mono text-cyber-cyan">
                      ({log.role})
                    </span>
                  </td>
                  <td className="text-gray-300 text-xs">{log.module}</td>
                  <td>
                    <span className="px-2.5 py-1 rounded-full bg-neon-purple/15 text-neon-purple text-[11px] font-bold">
                      {log.action}
                    </span>
                  </td>
                  <td className="text-gray-300 text-xs">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
