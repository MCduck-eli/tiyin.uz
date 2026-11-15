"use client";

import { motion } from "framer-motion";
import { AlertCircle, TrendingDown } from "lucide-react";

interface CategoryPreviewProps {
    totalBalance: number;
    expenses: any[];
    currencySymbol: string;
}

export function CategoryPreview({
    totalBalance,
    expenses,
    currencySymbol,
}: CategoryPreviewProps) {
    const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
    const spendingRatio = totalSpent / (totalBalance || 1);
    const isRunningLow = spendingRatio >= 0.8 && spendingRatio < 1;
    const isOut = spendingRatio >= 1;

    return (
        <div className="space-y-3 w-full">
            {isOut ? (
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex items-center gap-3 rounded-[20px] border-0 bg-[#2a1512] p-4 text-[#e08a76] neu-out"
                >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0b1113] neu-in-sm">
                        <AlertCircle className="w-5 h-5 animate-pulse" />
                    </span>
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-tight">
                            DIQQAT! PULINGIZ TUGADI
                        </p>
                        <p className="text-[10px] font-medium text-white/60">
                            Siz limitdan chiqdingiz. Tejash rejimiga o&apos;ting!
                        </p>
                    </div>
                </motion.div>
            ) : isRunningLow ? (
                <motion.div
                    initial={{ y: -10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="flex items-center gap-3 rounded-[20px] border-0 bg-[#241c0f] p-4 text-[#e0b871] neu-out"
                >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0b1113] neu-in-sm">
                        <TrendingDown className="w-5 h-5" />
                    </span>
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-tight">
                            Mablag&apos; kam qolmoqda
                        </p>
                        <p className="text-[10px] font-medium text-white/60">
                            Balansingizning 80% dan ko&apos;pi sarflandi.
                        </p>
                    </div>
                </motion.div>
            ) : null}
        </div>
    );
}
