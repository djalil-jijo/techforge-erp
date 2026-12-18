"use client";

import React, { useState } from "react";
import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { QrCodeSvg } from "@/components/ui/QrCodeSvg";
import {
  Award,
  CheckCircle2,
  ExternalLink,
  Lock,
  Printer,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SafetyBadge {
  id: string;
  name: string;
  machine: string;
  unlocked: boolean;
  quizQuestion: string;
  quizOptions: string[];
  correctIndex: number;
}

const INITIAL_BADGES: SafetyBadge[] = [
  {
    id: "BDG-3DP",
    name: "مشغل طابعات 3D المعتمد",
    machine: "Bambu Lab X1C / Ender-3",
    unlocked: true,
    quizQuestion: "ما هي درجة حرارة فوهة الطباعة المعتادة لخيط PLA؟",
    quizOptions: ["100°C", "200°C - 215°C", "350°C"],
    correctIndex: 1,
  },
  {
    id: "BDG-SLD",
    name: "رخصة اللحام الإلكتروني الآمن",
    machine: "محطة اللحام TS100",
    unlocked: true,
    quizQuestion: "ما أول إجراء عند الانتهاء من اللحام؟",
    quizOptions: ["ترك الكاوية فوق الطاولة", "إعادتها للحامل وفصل الطاقة", "تبريدها بالماء"],
    correctIndex: 1,
  },
  {
    id: "BDG-LSR",
    name: "رخصة القص بالليزر CO2",
    machine: "CO2 Laser Cutter 60W",
    unlocked: false,
    quizQuestion: "هل يُسمح بقص مادة PVC داخل قاصة الليزر؟",
    quizOptions: [
      "نعم في أي وقت",
      "لا إطلاقاً لأنها تطلق غاز الكلور السام",
      "فقط على سرعة منخفضة",
    ],
    correctIndex: 1,
  },
  {
    id: "BDG-CNC",
    name: "رخصة الحفر الرقمي CNC",
    machine: "CNC 3018 Pro Router",
    unlocked: false,
    quizQuestion: "ما الواجب ارتداؤه قبل تشغيل آلة الحفر CNC؟",
    quizOptions: ["نظارات الحماية وتثبيت القطعة بإحكام", "قفازات قماشية فضفاضة", "لا شيء"],
    correctIndex: 0,
  },
];

export default function StudentPassportPage() {
  const [badges, setBadges] = useState<SafetyBadge[]>(INITIAL_BADGES);
  const [activeQuiz, setActiveQuiz] = useState<SafetyBadge | null>(null);
  const [quizError, setQuizError] = useState("");

  const handleAnswer = (idx: number) => {
    if (!activeQuiz) return;
    if (idx === activeQuiz.correctIndex) {
      setBadges((prev) =>
        prev.map((b) => (b.id === activeQuiz.id ? { ...b, unlocked: true } : b))
      );
      setActiveQuiz(null);
      setQuizError("");
    } else {
      setQuizError("إجابة غير صحيحة، راجع قواعد السلامة وحاول مجدداً.");
    }
  };

  return (
    <div className="space-y-8 text-right">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-obsidian-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-cyber-cyan" />
            الجواز التقني ورخص السلامة
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            بطاقة الدخول الذكية للمختبر، رخص تشغيل آلات FabLab، وملف الإنجاز العام.
          </p>
        </div>

        <Link
          href="/portfolio/STU-801"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyber-cyan text-obsidian-950 font-bold text-xs hover:bg-cyber-cyan/90"
        >
          <ExternalLink className="w-4 h-4" />
          عرض ملف الإنجاز العام (Portfolio)
        </Link>
      </div>

      {/* Digital QR Passport Card */}
      <GlassCard glowColor="cyan" className="p-8" hoverable={false}>
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 flex-1">
            <span className="px-3 py-1 rounded-full bg-cyber-cyan/15 text-cyber-cyan text-[11px] font-bold font-mono">
              TECHFORGE PASS · STU-801
            </span>
            <h2 className="text-2xl font-extrabold text-white">أمين بوعزيز</h2>
            <p className="text-sm text-gray-400">
              مسار الروبوتيك والذكاء الاصطناعي · المستوى 3
            </p>
            <div className="flex flex-wrap gap-3 pt-2 text-xs">
              <span className="px-3 py-1.5 rounded-lg bg-obsidian-900 border border-obsidian-800 text-gray-300">
                الشارات المفتوحة: {badges.filter((b) => b.unlocked).length} / {badges.length}
              </span>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-obsidian-700 text-gray-300 hover:text-white cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                طباعة البطاقة
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <QrCodeSvg value="TECHFORGE:STUDENT:STU-801:AMINE" size={148} />
            <span className="text-[10px] font-mono text-gray-500">
              امسح الرمز عند بوابة المختبر أو استلام العهدة
            </span>
          </div>
        </div>
      </GlassCard>

      {/* Safety Quiz Modal/Card */}
      {activeQuiz && (
        <GlassCard glowColor="amber" className="p-6 space-y-4" hoverable={false}>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-laser-amber" />
              اختبار السلامة السريع: {activeQuiz.name}
            </h3>
            <button
              onClick={() => {
                setActiveQuiz(null);
                setQuizError("");
              }}
              className="text-xs text-gray-400 hover:text-white cursor-pointer"
            >
              إغلاق
            </button>
          </div>
          <p className="text-sm text-gray-200">{activeQuiz.quizQuestion}</p>
          {quizError && <p className="text-xs text-neon-red">{quizError}</p>}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {activeQuiz.quizOptions.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                className="p-3 rounded-xl border border-obsidian-700 bg-obsidian-900/70 hover:border-cyber-cyan text-xs text-gray-200 text-right cursor-pointer transition-colors"
              >
                {opt}
              </button>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Machine Badges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {badges.map((badge) => (
          <GlassCard
            key={badge.id}
            glowColor={badge.unlocked ? "emerald" : "none"}
            className={cn("p-6 space-y-3", !badge.unlocked && "opacity-80")}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center border",
                    badge.unlocked
                      ? "bg-emerald-glow/10 border-emerald-glow/30 text-emerald-glow"
                      : "bg-obsidian-900 border-obsidian-800 text-gray-500"
                  )}
                >
                  {badge.unlocked ? (
                    <Award className="w-5 h-5" />
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">{badge.name}</h3>
                  <p className="text-xs text-gray-400 font-mono">{badge.machine}</p>
                </div>
              </div>

              {badge.unlocked ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-glow">
                  <CheckCircle2 className="w-4 h-4" />
                  مفعّل
                </span>
              ) : (
                <button
                  onClick={() => setActiveQuiz(badge)}
                  className="px-3 py-1.5 rounded-lg bg-laser-amber/15 border border-laser-amber/40 text-laser-amber text-xs font-bold hover:bg-laser-amber/25 cursor-pointer"
                >
                  اجتياز الاختبار
                </button>
              )}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
