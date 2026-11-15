"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowUpRight, Target, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useTranslations } from "next-intl";

interface UserStats {
    balance: number;
    currency: string;
}

interface MaqsadProps {
    userStats: UserStats;
    monthlyTotal: number;
    getCurrencySymbol: (currency: string) => string;
}

export default function MaqsadCard({
    userStats,
    monthlyTotal,
    getCurrencySymbol,
}: MaqsadProps) {
    const navigate = useRouter();
    const t = useTranslations("MaqsadCard");

    const goalAnalysis = useMemo(() => {
        const income = userStats.balance;
        const expenses = monthlyTotal;
        const savings = income - expenses;
        const rate = income > 0 ? (savings / income) * 100 : 0;

        let status = {
            key: "stable",
            color: "text-blue-500",
            bg: "bg-blue-500",
        };

        if (rate > 30) {
            status = {
                key: "fast",
                color: "text-emerald-500",
                bg: "bg-emerald-500",
            };
        } else if (rate < 10 && rate > 0) {
            status = {
                key: "slow",
                color: "text-orange-500",
                bg: "bg-orange-500",
            };
        } else if (savings <= 0) {
            status = {
                key: "danger",
                color: "text-destructive",
                bg: "bg-destructive",
            };
        }

        return {
            rate: Math.max(0, rate),
            label: t(`statuses.${status.key}.label`),
            message: t(`statuses.${status.key}.message`),
            color: status.color,
            bg: status.bg,
            savings,
        };
    }, [monthlyTotal, userStats.balance, t]);

    return (
        <div className="mt-4 mb-10">
            <Card className="relative overflow-hidden rounded-[26px] border-0 bg-[#0e1618] p-6 shadow-none ring-0 neu-out">
                <div className="flex flex-col lg:flex-row gap-8 relative z-10">
                    <div className="flex-1 space-y-6">
                        <div className="flex justify-between items-end">
                            <div className="space-y-2">
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0b1113] neu-in-sm text-[10px] font-medium uppercase tracking-[0.12em] text-white/50">
                                    {t("liveProgress")}
                                </div>
                                <h3 className="text-[15px] font-semibold tracking-tight normal-case text-white">
                                    {t("title")}
                                </h3>
                            </div>
                            <div className="text-right">
                                <span
                                    className={`text-[26px] font-semibold tabular-nums ${goalAnalysis.color}`}
                                >
                                    {Math.round(goalAnalysis.rate)}%
                                </span>
                                <p className="text-[10px] text-white/35 font-medium uppercase tracking-[0.12em]">
                                    {t("monthlySavings")}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Progress
                                value={goalAnalysis.rate}
                                className="h-2.5 rounded-full bg-[#0b1113] neu-in-sm"
                            />
                            <div className="flex justify-between text-[11px] font-medium opacity-70 tracking-tight text-white/60">
                                <span>
                                    {t("spent")}:{" "}
                                    {monthlyTotal.toLocaleString()}
                                </span>
                                <span>
                                    {t("free")}:{" "}
                                    {goalAnalysis.savings.toLocaleString()}{" "}
                                    {getCurrencySymbol(userStats.currency)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 flex flex-col justify-center border-l border-white/[0.04] pl-0 lg:pl-10">
                        <div className="bg-[#0e1618] p-6 rounded-[22px] border-0 relative neu-out-sm">
                            <div
                                className={`absolute -top-3 -left-3 w-11 h-11 ${goalAnalysis.bg} rounded-full flex items-center justify-center text-white neu-out rotate-12`}
                            >
                                <Zap size={20} fill="currentColor" />
                            </div>
                            <div className="flex items-center justify-between mb-3">
                                <h4 className="font-semibold text-[11px] uppercase tracking-[0.12em] flex items-center gap-2 text-white/60">
                                    {t("aiCounselor")}{" "}
                                    <span className="w-2 h-2 rounded-full bg-[#a9d8bf] animate-pulse"></span>
                                </h4>
                                <span
                                    className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${goalAnalysis.bg} text-white uppercase neu-out-sm`}
                                >
                                    {goalAnalysis.label}
                                </span>
                            </div>
                            <p className="text-sm leading-relaxed font-semibold italic opacity-90 text-foreground/80">
                                "{goalAnalysis.message}"
                            </p>

                            <div className="mt-5 flex items-center justify-between">
                                <Button
                                    onClick={() => navigate.push("/goals")}
                                    className="rounded-full font-semibold text-xs px-6 h-11 border-0 bg-[#e8ece9] text-[#0a0f11] neu-out neu-press hover:bg-white hover:text-[#0a0f11]"
                                >
                                    {t("viewPlan")}{" "}
                                    <ArrowUpRight size={14} className="ml-1" />
                                </Button>
                                <div className="flex flex-col items-end">
                                    <span className="text-[10px] font-medium opacity-40 uppercase tracking-[0.12em]">
                                        {t("statusLabel")}
                                    </span>
                                    <span
                                        className={`text-xs font-semibold uppercase ${goalAnalysis.color}`}
                                    >
                                        {goalAnalysis.label}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="absolute -bottom-16 -right-16 opacity-[0.03] pointer-events-none select-none">
                    <Target size={300} />
                </div>
            </Card>
        </div>
    );
}
