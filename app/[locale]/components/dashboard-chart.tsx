"use client";

import { useEffect, useMemo, useState } from "react";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import { useTranslations } from "next-intl";

interface ExpenseChartProps {
    data: { date: string; amount: number }[];
    currencySymbol: string;
}

export const ExpenseChart = ({ data, currencySymbol }: ExpenseChartProps) => {
    const t = useTranslations("ExpenseChart");
    const [mounted, setMounted] = useState(false);
    const [mode, setMode] = useState<"daily" | "cumulative">("daily");

    useEffect(() => {
        setMounted(true);
    }, []);

    const cumulativeTotals = useMemo(() => {
        const totals: number[] = [];
        for (let index = 0; index < data.length; index += 1) {
            const previous = index === 0 ? 0 : totals[index - 1];
            totals.push(previous + (Number(data[index].amount) || 0));
        }
        return totals;
    }, [data]);

    const series = useMemo(
        () =>
            data.map((entry, index) => ({
                date: entry.date,
                amount:
                    mode === "daily"
                        ? Number(entry.amount) || 0
                        : cumulativeTotals[index],
            })),
        [cumulativeTotals, data, mode],
    );

    const compact = (value: number) => {
        const num = Number(value) || 0;
        if (num >= 1_000_000) return `${Math.round(num / 100_000) / 10}M`;
        if (num >= 1000) return `${Math.round(num / 100) / 10}k`;
        return `${num}`;
    };

    return (
        <div className="relative flex h-[440px] flex-col overflow-hidden rounded-[24px] border-0 bg-[#0e1618] p-6 neu-out lg:col-span-2 lg:h-full lg:min-h-[520px]">
            <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#2f7f6b]/20 blur-[90px]" />

            <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-[15px] font-semibold tracking-tight text-white">
                        {t("title")}
                    </h2>
                    <p className="mt-1 text-xs text-white/40">
                        {t("monthlyAnalysis")} · {currencySymbol}
                    </p>
                </div>
                <div className="flex items-center gap-1 rounded-full bg-[#0b1113] p-1.5 neu-in">
                    {(["daily", "cumulative"] as const).map((key) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => setMode(key)}
                            className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium transition-all ${
                                mode === key
                                    ? "bg-[#e8ece9] text-[#0a0f11] neu-out-sm"
                                    : "text-white/45 hover:text-white/75"
                            }`}
                        >
                            {t(key)}
                        </button>
                    ))}
                </div>
            </div>

            <div className="relative z-10 mt-6 min-h-0 flex-1 rounded-[18px] bg-[#0b1113] p-3 neu-in">
                {mounted && (
                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                        minWidth={0}
                        minHeight={220}
                    >
                        <AreaChart
                            data={series}
                            margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient
                                    id="tiyinAreaFill"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="#8fd3b4"
                                        stopOpacity={0.28}
                                    />
                                    <stop
                                        offset="70%"
                                        stopColor="#8fd3b4"
                                        stopOpacity={0.05}
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor="#8fd3b4"
                                        stopOpacity={0}
                                    />
                                </linearGradient>
                            </defs>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="rgba(255,255,255,0.05)"
                            />
                            <XAxis
                                dataKey="date"
                                axisLine={false}
                                tickLine={false}
                                minTickGap={24}
                                tick={{
                                    fontSize: 10,
                                    fill: "rgba(255,255,255,0.35)",
                                }}
                                dy={12}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                width={48}
                                tick={{
                                    fontSize: 10,
                                    fill: "rgba(255,255,255,0.3)",
                                }}
                                tickFormatter={compact}
                            />
                            <Tooltip
                                cursor={{
                                    stroke: "rgba(143,211,180,0.35)",
                                    strokeWidth: 1,
                                }}
                                contentStyle={{
                                    background: "#0e1618",
                                    border: "1px solid transparent",
                                    borderRadius: "16px",
                                    boxShadow:
                                        "-6px -6px 14px rgba(255,255,255,0.05), 6px 6px 16px rgba(0,0,0,0.6)",
                                    padding: "10px 12px",
                                }}
                                itemStyle={{
                                    color: "#a9d8bf",
                                    fontSize: "13px",
                                    fontWeight: 600,
                                }}
                                labelStyle={{
                                    color: "rgba(255,255,255,0.45)",
                                    fontSize: "10px",
                                    marginBottom: "4px",
                                }}
                                formatter={(value: unknown) => [
                                    `${(Number(value) || 0).toLocaleString()} ${currencySymbol}`,
                                    t("spent"),
                                ]}
                                labelFormatter={(label) =>
                                    t("dateLabel", { date: label })
                                }
                            />
                            <Area
                                type="monotone"
                                dataKey="amount"
                                stroke="#a9d8bf"
                                strokeWidth={2}
                                fill="url(#tiyinAreaFill)"
                                connectNulls
                                animationDuration={900}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
};
