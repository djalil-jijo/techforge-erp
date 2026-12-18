"use client";

import React, { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { CheckCircle2, Save, Settings, Shield } from "lucide-react";
import type { ErpSettings } from "@/lib/erp-db";

export default function SettingsPage() {
  const [settings, setSettings] = useState<ErpSettings | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/erp/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setSettings(data.settings);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch("/api/erp/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  if (!settings) {
    return (
      <div className="p-8 text-center text-gray-400 text-sm">
        جاري تحميل إعدادات النظام...
      </div>
    );
  }

  return (
    <div className="space-y-8 text-right">
      <div className="border-b border-obsidian-800 pb-6">
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <Settings className="w-7 h-7 text-cyber-cyan" />
          إعدادات النظام والصلاحيات
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          ضبط بيانات المؤسسة، الضرائب، السنة الدراسية، ومصفوفة صلاحيات الأدوار.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <GlassCard className="p-6 space-y-5" hoverable={false}>
          <h3 className="text-sm font-bold text-white border-b border-obsidian-800 pb-3">
            الإعدادات العامة للمركز
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-gray-400 mb-1.5">اسم المركز / المؤسسة</label>
              <input
                type="text"
                className="w-full"
                value={settings.centerName}
                onChange={(e) =>
                  setSettings({ ...settings, centerName: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-gray-400 mb-1.5">السنة الدراسية</label>
              <input
                type="text"
                className="w-full"
                value={settings.academicYear}
                onChange={(e) =>
                  setSettings({ ...settings, academicYear: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-gray-400 mb-1.5">العملة الافتراضية</label>
              <input
                type="text"
                className="w-full"
                value={settings.currency}
                onChange={(e) =>
                  setSettings({ ...settings, currency: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-gray-400 mb-1.5">نسبة الضريبة TVA (%)</label>
              <input
                type="number"
                className="w-full"
                value={settings.taxRate}
                onChange={(e) =>
                  setSettings({ ...settings, taxRate: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="block text-gray-400 mb-1.5">البريد الإلكتروني الرسمي</label>
              <input
                type="email"
                dir="ltr"
                className="w-full text-left"
                value={settings.email}
                onChange={(e) =>
                  setSettings({ ...settings, email: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-gray-400 mb-1.5">رقم الهاتف</label>
              <input
                type="text"
                dir="ltr"
                className="w-full text-left"
                value={settings.phone}
                onChange={(e) =>
                  setSettings({ ...settings, phone: e.target.value })
                }
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-gray-400 mb-1.5">العنوان</label>
              <input
                type="text"
                className="w-full"
                value={settings.address}
                onChange={(e) =>
                  setSettings({ ...settings, address: e.target.value })
                }
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2 text-xs">
            <label className="inline-flex items-center gap-2 text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoDeductMaterials}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    autoDeductMaterials: e.target.checked,
                  })
                }
                className="accent-cyber-cyan"
              />
              خصم المواد الخام تلقائياً عند تنفيذ طلبات FabLab
            </label>
            <label className="inline-flex items-center gap-2 text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enablePublicShop}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    enablePublicShop: e.target.checked,
                  })
                }
                className="accent-cyber-cyan"
              />
              تفعيل المتجر الإلكتروني العام
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-obsidian-800">
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-glow">
                <CheckCircle2 className="w-4 h-4" />
                تم حفظ الإعدادات بنجاح
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyber-cyan text-obsidian-950 font-bold text-xs hover:bg-cyber-cyan/90 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              حفظ التغييرات
            </button>
          </div>
        </GlassCard>
      </form>

      <GlassCard className="p-6 space-y-4" hoverable={false}>
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Shield className="w-4 h-4 text-neon-purple" />
          مصفوفة الصلاحيات المفعّلة (RBAC)
        </h3>
        <div className="overflow-x-auto text-xs">
          <table>
            <thead>
              <tr>
                <th>الدور</th>
                <th>المسار المحمي</th>
                <th>الصلاحيات</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="font-bold text-cyber-cyan">إدارة الجمعية (Admin)</td>
                <td className="font-mono text-gray-400" dir="ltr">/admin/*</td>
                <td className="text-gray-300">كامل الصلاحيات: المالية، الرواتب، المشتريات، المخزون، الإعدادات، وسجل التدقيق</td>
              </tr>
              <tr>
                <td className="font-bold text-emerald-glow">الأساتذة (Teacher)</td>
                <td className="font-mono text-gray-400" dir="ltr">/teacher/*</td>
                <td className="text-gray-300">تحضير الطلاب، رصد الدرجات، الحقيبة الرقمية، ورفع التقارير</td>
              </tr>
              <tr>
                <td className="font-bold text-neon-purple">الطلاب والأولياء (Portal)</td>
                <td className="font-mono text-gray-400" dir="ltr">/portal/*</td>
                <td className="text-gray-300">متابعة الجدول، كشف النقاط، الرسوم المالية، والمسابقات</td>
              </tr>
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
