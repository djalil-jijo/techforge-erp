"use client";

import React, { useState } from "react";
import { Bot, Send, Sparkles, X } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

const QUICK_PROMPTS = [
  "ما حالة صيانة آلات FabLab؟",
  "لخص الوضع المالي والفواتير",
  "اقترح مشروع روبوتيك بالمكونات المتوفرة",
];

export function TechForgeCopilot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "مرحباً! أنا مساعد TechForge الذكي. يمكنني تلخيص حالة الآلات والمالية والطلبات أو مساعدتك في مشاريع الروبوتيك.",
    },
  ]);

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/erp/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed }),
      });
      const data = (await res.json()) as { reply?: string };
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply || "تعذر الحصول على رد حالياً.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "حدث خطأ في الاتصال بالمساعد الذكي." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 left-6 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-cyber-cyan text-obsidian-950 font-bold text-xs shadow-lg shadow-cyber-cyan/25 hover:bg-cyber-cyan/90 transition-all cursor-pointer"
      >
        <Sparkles className="w-4 h-4" />
        <span>مساعد TechForge</span>
      </button>

      {open && (
        <div
          className="fixed bottom-20 left-6 z-50 w-80 sm:w-96 rounded-2xl border border-cyber-cyan/40 bg-obsidian-950/95 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden text-right"
          dir="rtl"
        >
          <div className="px-4 py-3 border-b border-obsidian-800 flex items-center justify-between bg-obsidian-900/60">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-cyber-cyan" />
              <span className="text-xs font-bold text-white">TechForge AI Copilot</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-gray-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 max-h-80 overflow-y-auto text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl leading-relaxed ${
                  m.role === "user"
                    ? "bg-cyber-cyan/15 border border-cyber-cyan/30 text-white mr-6"
                    : "bg-obsidian-900 border border-obsidian-800 text-gray-200 ml-6"
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="text-[11px] text-cyber-cyan font-mono">
                جاري تحليل بيانات النظام...
              </div>
            )}
          </div>

          <div className="px-3 pb-2 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendPrompt(q)}
                className="text-[10px] px-2.5 py-1 rounded-lg bg-obsidian-900 border border-obsidian-800 text-gray-400 hover:text-cyber-cyan hover:border-cyber-cyan/40 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            className="p-3 border-t border-obsidian-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اسأل المساعد الذكي..."
              className="flex-1 text-xs py-2 px-3"
            />
            <button
              type="submit"
              disabled={loading}
              className="p-2 rounded-lg bg-cyber-cyan text-obsidian-950 hover:bg-cyber-cyan/90 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
