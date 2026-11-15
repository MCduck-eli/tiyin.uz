"use client";

import { motion } from "framer-motion";
import { StatItem } from "@/types";

interface StatsProps {
    stats: StatItem[];
    userStats: { balance: number; currency: string };
    getCurrencySymbol: (code: string) => string;
}

function Sparkline({
    points,
    delay = 0,
}: {
    points: number[];
    delay?: number;
}) {
    if (!points || points.length < 2) return null;

    const max = Math.max(...points);
    const min = Math.min(...points);
    const span = max - min || 1;
    const step = 100 / (points.length - 1);
    const line = points
        .map(
            (value, index) =>
                `${index === 0 ? "M" : "L"}${(index * step).toFixed(2)},${(
                    26 -
                    ((value - min) / span) * 24
                ).toFixed(2)}`,
        )
        .join(" ");

    return (
        <svg
            viewBox="0 0 100 28"
            preserveAspectRatio="none"
            className="h-9 w-[104px]"
            aria-hidden="true"
            focusable="false"
        >
            <motion.path
                d={`${line} L100,28 L0,28 Z`}
                fill="currentColor"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.1 }}
                transition={{
                    duration: 0.7,
                    delay: delay + 0.2,
                    ease: "easeOut",
                }}
            />
            <motion.path
                d={line}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                    duration: 1.1,
                    delay,
                    ease: "easeOut",
                }}
            />
        </svg>
    );
}

export default function DashboardCard({
    stats,
    userStats,
    getCurrencySymbol,
}: StatsProps) {
    const symbol = getCurrencySymbol(userStats.currency);

    return (
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat, index) => {
                const highlighted = stat.id === "2";
                const series = (stat as { series?: number[] }).series ?? [];

                return (
                    <motion.div
                        key={stat.id}
                        initial={{ opacity: 0, y: 22, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                            type: "spring",
                            stiffness: 180,
                            damping: 24,
                            mass: 0.7,
                            delay: 0.12 + index * 0.08,
                        }}
                        className={`relative overflow-hidden rounded-[22px] border-0 p-5 neu-out ${
                            highlighted
                                ? "bg-[linear-gradient(135deg,#3d2f16_0%,#2a2110_45%,#141209_100%)]"
                                : "bg-[#0e1618]"
                        }`}
                    >
                        <div
                            className={`pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-full blur-[60px] ${
                                highlighted
                                    ? "bg-[#c99a4b]/25"
                                    : "bg-[#2f7f6b]/20"
                            }`}
                        />

                        <div className="relative z-10 flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.1em] text-white/45">
                                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0b1113] neu-in-sm [&>svg]:h-3.5 [&>svg]:w-3.5">
                                    {stat.icon}
                                </span>
                                {stat.title}
                            </div>
                            <span
                                className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium tabular-nums neu-in-sm ${
                                    highlighted
                                        ? "bg-[#1d1608] text-[#e6c48a]"
                                        : "bg-[#0b1113] text-white/45"
                                }`}
                            >
                                {stat.trend}
                            </span>
                        </div>

                        <div className="relative z-10 mt-6 flex items-end justify-between gap-3">
                            <h3 className="text-[26px] font-semibold leading-none tracking-tight text-white tabular-nums">
                                {stat.value}
                                {stat.id !== "4" && (
                                    <span className="ml-1.5 text-xs font-medium text-white/35">
                                        {symbol}
                                    </span>
                                )}
                            </h3>
                            <div
                                className={
                                    highlighted
                                        ? "text-[#e0b871]/80"
                                        : "text-white/35"
                                }
                            >
                                <Sparkline
                                    points={series}
                                    delay={0.4 + index * 0.08}
                                />
                            </div>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}
