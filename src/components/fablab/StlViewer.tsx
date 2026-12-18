"use client";

import React, { useEffect, useRef, useState } from "react";
import { RotateCw, ZoomIn, ZoomOut, Box } from "lucide-react";
import type { StlAnalysis, Vec3 } from "@/lib/stl-parser";

interface StlViewerProps {
  analysis: StlAnalysis | null;
}

export function StlViewer({ analysis }: StlViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rot, setRot] = useState({ x: -0.55, y: 0.65 });
  const [zoom, setZoom] = useState(1);
  const [autoSpin, setAutoSpin] = useState(true);
  const draggingRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  useEffect(() => {
    if (!autoSpin) return;
    const id = setInterval(() => {
      setRot((prev) => ({ ...prev, y: prev.y + 0.025 }));
    }, 30);
    return () => clearInterval(id);
  }, [autoSpin]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background grid
    ctx.strokeStyle = "rgba(0, 217, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    if (!analysis || analysis.triangles.length === 0) return;

    const scale = (Math.min(w, h) * 0.52 * zoom) / analysis.maxSpan;
    const cosX = Math.cos(rot.x);
    const sinX = Math.sin(rot.x);
    const cosY = Math.cos(rot.y);
    const sinY = Math.sin(rot.y);

    const project = (v: Vec3) => {
      const px = v.x - analysis.center.x;
      const py = v.y - analysis.center.y;
      const pz = v.z - analysis.center.z;

      // Rotate Y then X
      const x1 = px * cosY - pz * sinY;
      const z1 = px * sinY + pz * cosY;
      const y2 = py * cosX - z1 * sinX;
      const z2 = py * sinX + z1 * cosX;

      return {
        x: w / 2 + x1 * scale,
        y: h / 2 - y2 * scale,
        z: z2,
      };
    };

    // Sample triangles if very large mesh for smooth 60fps
    const maxTris = 2500;
    const step = Math.max(1, Math.floor(analysis.triangles.length / maxTris));
    const projected: Array<{
      p1: { x: number; y: number; z: number };
      p2: { x: number; y: number; z: number };
      p3: { x: number; y: number; z: number };
      depth: number;
    }> = [];

    for (let i = 0; i < analysis.triangles.length; i += step) {
      const t = analysis.triangles[i];
      const p1 = project(t.v1);
      const p2 = project(t.v2);
      const p3 = project(t.v3);
      projected.push({ p1, p2, p3, depth: (p1.z + p2.z + p3.z) / 3 });
    }

    projected.sort((a, b) => a.depth - b.depth);

    for (const tri of projected) {
      const shade = Math.min(1, Math.max(0.2, 0.55 + tri.depth / (analysis.maxSpan * 1.4)));
      ctx.beginPath();
      ctx.moveTo(tri.p1.x, tri.p1.y);
      ctx.lineTo(tri.p2.x, tri.p2.y);
      ctx.lineTo(tri.p3.x, tri.p3.y);
      ctx.closePath();
      ctx.fillStyle = `rgba(0, 217, 255, ${(0.14 * shade).toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(0, 217, 255, ${(0.55 * shade).toFixed(3)})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  }, [analysis, rot, zoom]);

  if (!analysis || analysis.triangles.length === 0) {
    return (
      <div className="h-56 rounded-2xl border border-obsidian-800 bg-obsidian-950/70 flex flex-col items-center justify-center text-gray-500 text-xs gap-2">
        <Box className="w-8 h-8 text-cyber-cyan/40" />
        <span>ارفع ملف STL أو حمّل النموذج التجريبي لمعاينته ثلاثي الأبعاد</span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-cyber-cyan/30 bg-obsidian-950/90 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-obsidian-800 text-[11px] text-gray-400">
        <span className="font-mono text-cyber-cyan">
          {analysis.triangleCount.toLocaleString()} مثلث · {analysis.volumeCm3} cm³
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.2, z + 0.2))}
            className="p-1 rounded hover:bg-obsidian-800 text-gray-300 cursor-pointer"
            title="تكبير"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.2))}
            className="p-1 rounded hover:bg-obsidian-800 text-gray-300 cursor-pointer"
            title="تصغير"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAutoSpin((s) => !s)}
            className={`p-1 rounded hover:bg-obsidian-800 cursor-pointer ${
              autoSpin ? "text-cyber-cyan" : "text-gray-500"
            }`}
            title="تدوير تلقائي"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={240}
        className="w-full h-56 cursor-grab active:cursor-grabbing touch-none"
        onMouseDown={(e) => {
          setAutoSpin(false);
          draggingRef.current = { active: true, x: e.clientX, y: e.clientY };
        }}
        onMouseMove={(e) => {
          if (!draggingRef.current.active) return;
          const dx = e.clientX - draggingRef.current.x;
          const dy = e.clientY - draggingRef.current.y;
          draggingRef.current = { active: true, x: e.clientX, y: e.clientY };
          setRot((prev) => ({
            x: prev.x + dy * 0.01,
            y: prev.y + dx * 0.01,
          }));
        }}
        onMouseUp={() => {
          draggingRef.current.active = false;
        }}
        onMouseLeave={() => {
          draggingRef.current.active = false;
        }}
      />
    </div>
  );
}
