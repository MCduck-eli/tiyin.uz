"use client";

import { ArrowUpRight, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";

interface CostProps {
    setView: (view: "dashboard" | "history") => void;
    expenses: {
        id: string;
        note?: string;
        category?: string;
        amount: number;
        date: string;
    }[];
    handleDeleteExpense: (id: string) => void;
}

export default function AllCost({
    setView,
    expenses,
    handleDeleteExpense,
}: CostProps) {
    const t = useTranslations("RecentActivities");
    const locale = useLocale();

    const shortDate = (value: string) =>
        new Intl.DateTimeFormat(locale, {
            day: "numeric",
            month: "short",
        }).format(new Date(value));

    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[24px] border-0 bg-[#0e1618] p-5 neu-out">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-[15px] font-semibold tracking-tight text-white">
                    {t("title")}
                </h2>
                <button
                    onClick={() => setView("history")}
                    className="flex items-center gap-1 rounded-full bg-[#0e1618] px-3 py-1.5 text-[10px] font-semibold text-white/60 neu-out-sm neu-press hover:text-white"
                >
                    {t("viewAll")} <ArrowUpRight className="h-3 w-3" />
                </button>
            </div>
            <div className="custom-scrollbar min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1">
                {expenses.length === 0 ? (
                    <p className="pt-8 text-center text-xs text-white/35">
                        {t("noExpenses")}
                    </p>
                ) : (
                    expenses.slice(0, 6).map((expense, index) => (
                        <motion.div
                            key={expense.id}
                            initial={{ opacity: 0, x: -18 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                                type: "spring",
                                stiffness: 200,
                                damping: 26,
                                delay: 0.2 + index * 0.06,
                            }}
                            className="group flex items-center justify-between gap-3 rounded-[16px] border-0 bg-[#0e1618] px-3.5 py-3 transition-all neu-out-sm hover:bg-[#101a1c]"
                        >
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#0b1113] text-[11px] font-medium text-white/55 neu-in-sm">
                                    {(expense.category || "?")
                                        .slice(0, 2)
                                        .toUpperCase()}
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate text-[13px] font-medium text-white/90">
                                        {expense.note || t("defaultNote")}
                                    </p>
                                    <p className="truncate text-[10px] uppercase tracking-[0.1em] text-white/35">
                                        {expense.category}
                                    </p>
                                </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                                <span className="rounded-full bg-[#0b1113] px-2.5 py-1 text-[10px] font-medium text-white/45 neu-in-sm">
                                    {shortDate(expense.date)}
                                </span>
                                <p className="w-16 text-right text-[13px] font-semibold text-white tabular-nums">
                                    -{Number(expense.amount).toLocaleString()}
                                </p>
                                <button
                                    onClick={() =>
                                        handleDeleteExpense(expense.id)
                                    }
                                    className="grid h-7 w-7 place-items-center rounded-full bg-[#0e1618] opacity-0 transition-opacity neu-out-sm group-hover:opacity-100"
                                >
                                    <Trash2 className="h-3.5 w-3.5 text-white/30 hover:text-destructive" />
                                </button>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}
