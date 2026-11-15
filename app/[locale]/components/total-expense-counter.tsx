"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { TrendingDown, CreditCard } from "lucide-react";
import { useTranslations } from "next-intl";

interface TotalExpenseCounterProps {
    expenses: any[];
    currencySymbol: string;
}

export function TotalExpenseCounter({
    expenses,
    currencySymbol,
}: TotalExpenseCounterProps) {
    const t = useTranslations("DashboardMessage.ExpenseCounter");

    const monthlyTotalSpent = useMemo(() => {
        return expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    }, [expenses]);

    const monthlyCount = useMemo(() => {
        return expenses.length;
    }, [expenses]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-[22px] border-0 bg-[#0e1618] p-5 neu-out"
        >
            <div className="absolute -right-4 -bottom-6 h-24 w-24 rounded-full bg-[#2f7f6b]/20 blur-3xl transition-colors group-hover:bg-[#2f7f6b]/30" />

            <div className="relative z-10 flex items-center gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#0b1113] neu-in-sm">
                    <TrendingDown className="h-5 w-5 text-[#a9d8bf]" />
                </div>

                <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/45">
                        {t("title")}
                    </p>
                    <div className="flex items-baseline gap-1.5">
                        <motion.h2
                            key={monthlyTotalSpent}
                            initial={{ opacity: 0, filter: "blur(4px)" }}
                            animate={{ opacity: 1, filter: "blur(0px)" }}
                            className="text-[26px] font-semibold leading-none tracking-tight text-white tabular-nums"
                        >
                            {monthlyTotalSpent.toLocaleString()}
                        </motion.h2>
                        <span className="text-xs font-medium uppercase text-white/40">
                            {currencySymbol}
                        </span>
                    </div>
                </div>
            </div>

            <div className="relative z-10 flex shrink-0 flex-col items-end">
                <div className="flex items-center gap-1.5 rounded-full bg-[#0b1113] px-3 py-2 neu-in-sm">
                    <CreditCard className="h-3 w-3 text-white/40" />
                    <span className="text-[10px] font-medium text-white/60">
                        {t("operations", { count: monthlyCount })}
                    </span>
                </div>
            </div>
        </motion.div>
    );
}
