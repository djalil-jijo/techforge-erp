"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Settings, User, Search, CheckCheck, LogOut } from "lucide-react";
import type { ErpNotification } from "@/lib/erp-db";
import type { SessionUser } from "@/lib/auth";

export function Topbar() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<ErpNotification[]>([]);
  const [openNotifications, setOpenNotifications] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/erp/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.notifications) setNotifications(data.notifications);
      });

    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.user) setUser(data.user);
      });

    return () => {
      active = false;
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = async () => {
    const res = await fetch("/api/erp/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    if (res.ok) {
      const data = (await res.json()) as { notifications: ErpNotification[] };
      setNotifications(data.notifications);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="h-20 border-b border-obsidian-800 flex items-center justify-between px-8 md:px-10 bg-obsidian-950/50 backdrop-blur-md sticky top-0 z-20">
      {/* Search Bar */}
      <div className="hidden md:flex flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="بحث سريع..."
            className="w-full bg-obsidian-900/50 border border-obsidian-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyber-cyan/50 focus:ring-1 focus:ring-cyber-cyan/30"
          />
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4 md:gap-5 relative">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setOpenNotifications((v) => !v)}
            className="relative p-2 text-gray-400 hover:text-cyber-cyan transition-colors cursor-pointer"
            aria-label="الإشعارات"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-neon-red text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {openNotifications && (
            <div className="absolute left-0 mt-3 w-80 rounded-2xl border border-obsidian-700 bg-obsidian-950/95 backdrop-blur-xl shadow-2xl p-4 z-50 text-right">
              <div className="flex items-center justify-between pb-3 border-b border-obsidian-800">
                <span className="text-xs font-bold text-white">
                  الإشعارات ({unreadCount} غير مقروء)
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1 text-[11px] text-cyber-cyan hover:underline cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    تحديد الكل كمقروء
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-obsidian-800/60 mt-2">
                {notifications.length === 0 ? (
                  <p className="text-xs text-gray-500 py-6 text-center">
                    لا توجد إشعارات حالياً.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`py-3 text-xs space-y-1 ${
                        n.read ? "opacity-60" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{n.title}</span>
                        <span className="text-[10px] text-gray-500">
                          {n.createdAt}
                        </span>
                      </div>
                      <p className="text-gray-400 leading-relaxed">{n.message}</p>
                      {n.link && (
                        <Link
                          href={n.link}
                          onClick={() => setOpenNotifications(false)}
                          className="inline-block text-[11px] text-cyber-cyan hover:underline"
                        >
                          عرض التفاصيل ←
                        </Link>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Settings */}
        {user?.role === "admin" && (
          <Link
            href="/admin/settings"
            className="p-2 text-gray-400 hover:text-laser-amber transition-colors"
            title="إعدادات النظام"
          >
            <Settings className="w-5 h-5" />
          </Link>
        )}

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-4 border-l border-obsidian-800">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-white">
              {user?.name || "مستخدم النظام"}
            </p>
            <p className="text-xs text-gray-500 font-mono">
              {user?.email || "TechForge ERP"}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/30 flex items-center justify-center">
            <User className="w-5 h-5 text-cyber-cyan" />
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-neon-red transition-colors cursor-pointer"
            title="تسجيل الخروج"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
