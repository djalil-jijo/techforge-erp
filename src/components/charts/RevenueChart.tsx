"use client";

import React, { useSyncExternalStore } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { MOCK_REVENUE } from "@/lib/mock-data";

const emptySubscribe = () => () => {};

export function RevenueChart() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <div className="w-full h-[300px] bg-obsidian-900/20 animate-pulse rounded-xl flex items-center justify-center border border-obsidian-800">
        <span className="text-gray-500 font-mono text-xs">Loading telemetry chart...</span>
      </div>
    );
  }

  return (
    <div className="w-full h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={MOCK_REVENUE}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1c1c28" vertical={false} />
          <XAxis 
            dataKey="month" 
            stroke="#6b7280" 
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            stroke="#6b7280" 
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value / 1000}k`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(10, 10, 16, 0.9)",
              borderColor: "#2a2a3c",
              borderRadius: "12px",
              color: "#f4f4f7",
            }}
            formatter={(value) => [`${Number(value ?? 0).toLocaleString()} DZD`, "Revenue"]}
          />
          <Area
            type="monotone"
            dataKey="amount"
            stroke="#00e5ff"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorRevenue)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
