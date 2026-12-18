import React from "react";
import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { Award, Cpu, Trophy, ArrowRight, Sparkles } from "lucide-react";

const PORTFOLIO_PROJECTS = [
  {
    title: "طائرة بدون طيار للري الذكي",
    category: "الروبوتيك وإنترنت الأشياء",
    components: ["ESP32", "حساس رطوبة التربة", "هيكل مطبوع PLA", "محركات Brushless"],
    summary:
      "نظام ذكي لمراقبة رطوبة التربة وتوجيه الطائرة لتغطية المساحات الزراعية آلياً.",
  },
  {
    title: "ذراع روبوتية بـ 4 محاور",
    category: "التصميم الميكانيكي FabLab",
    components: ["Arduino Mega", "4x Servo MG996R", "قطع مقصوصة بالليزر 3mm"],
    summary:
      "ذراع آلية لفرز القطع الصغيرة باستخدام حساسات الألوان والتحكم التسلسلي.",
  },
];

export default async function PublicStudentPortfolio({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="min-h-screen bg-obsidian-950 text-foreground py-12 px-6 md:px-16" dir="rtl">
      <div className="max-w-5xl mx-auto space-y-10">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-cyber-cyan"
          >
            <ArrowRight className="w-4 h-4" />
            العودة لمنصة TechForge
          </Link>
          <span className="text-xs font-mono text-gray-500">PORTFOLIO ID: {id}</span>
        </div>

        <GlassCard glowColor="cyan" className="p-8" hoverable={false}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                ملف إنجاز تقني موثق · TechForge Academy
              </div>
              <h1 className="text-3xl font-extrabold text-white">أمين بوعزيز</h1>
              <p className="text-sm text-gray-400">
                طالب متميز في مسار الروبوتيك والذكاء الاصطناعي · المستوى 3
              </p>
            </div>
            <div className="flex gap-3 text-center">
              <div className="px-4 py-3 rounded-xl bg-obsidian-900 border border-obsidian-800">
                <span className="text-2xl font-extrabold text-cyber-cyan font-mono block">2</span>
                <span className="text-[11px] text-gray-400">مشاريع منجزة</span>
              </div>
              <div className="px-4 py-3 rounded-xl bg-obsidian-900 border border-obsidian-800">
                <span className="text-2xl font-extrabold text-emerald-glow font-mono block">18.2</span>
                <span className="text-[11px] text-gray-400">المعدل التراكمي</span>
              </div>
            </div>
          </div>
        </GlassCard>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PORTFOLIO_PROJECTS.map((proj) => (
            <GlassCard key={proj.title} glowColor="purple" className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-neon-purple">{proj.category}</span>
                <Cpu className="w-4 h-4 text-cyber-cyan" />
              </div>
              <h2 className="text-lg font-bold text-white">{proj.title}</h2>
              <p className="text-xs text-gray-400 leading-relaxed">{proj.summary}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {proj.components.map((c) => (
                  <span
                    key={c}
                    className="px-2.5 py-1 rounded-lg bg-obsidian-900 border border-obsidian-800 text-[11px] text-gray-300 font-mono"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </GlassCard>
          ))}
        </div>

        <GlassCard glowColor="amber" className="p-6 flex items-center justify-between" hoverable={false}>
          <div className="flex items-center gap-3">
            <Trophy className="w-6 h-6 text-laser-amber" />
            <div>
              <h3 className="font-bold text-white text-sm">كأس الجزائر للروبوتات 2026</h3>
              <p className="text-xs text-gray-400">قائد الفريق · المركز الأول في فئة الزراعة الذكية</p>
            </div>
          </div>
          <Award className="w-6 h-6 text-emerald-glow" />
        </GlassCard>
      </div>
    </div>
  );
}
