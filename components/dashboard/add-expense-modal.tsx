"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, MessageSquare, Banknote, CornerDownLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

interface AddExpenseProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (expense: any) => void;
}

export function AddExpenseModal({ isOpen, onClose, onAdd }: AddExpenseProps) {
    const t = useTranslations("AddExpense");
    const CATEGORIES = useMemo(
        () => [
            { id: "food", name: t("categories.food"), icon: "🍱" },
            { id: "transport", name: t("categories.transport"), icon: "壓" },
            { id: "clothing", name: t("categories.clothing"), icon: "👕" },
            { id: "household", name: t("categories.household"), icon: "🏠" },
            {
                id: "entertainment",
                name: t("categories.entertainment"),
                icon: "🎮",
            },
            { id: "other", name: t("categories.other"), icon: "✨" },
        ],
        [t],
    );

    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState("food");
    const [note, setNote] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount) return;
        const selectedCat = CATEGORIES.find((c) => c.id === category);

        onAdd({
            amount: parseFloat(amount),
            category: selectedCat?.name || category,
            note,
            date: new Date().toISOString(),
        });
        setAmount("");
        setNote("");
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-200 flex justify-end overflow-hidden">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-background/50 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{
                            type: "spring",
                            damping: 25,
                            stiffness: 220,
                        }}
                        className="relative w-full max-w-md bg-[#0e1618] border-l border-transparent h-full flex flex-col rounded-l-[36px] shadow-[-30px_0_60px_rgba(0,0,0,0.55)]"
                    >
                        <div className="relative z-10 flex-1 flex flex-col p-8">
                            <div className="flex justify-between items-center mb-8">
                                <div>
                                    <h2 className="text-2xl font-semibold tracking-tight text-white">
                                        {t("title")}
                                    </h2>
                                    <p className="text-white/40 text-xs font-medium">
                                        {t("subtitle")}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={onClose}
                                    className="rounded-full border-0 bg-[#0e1618] text-white/60 neu-out-sm neu-press hover:bg-[#101a1c] hover:text-white"
                                >
                                    <X className="w-5 h-5" />
                                </Button>
                            </div>

                            <form
                                onSubmit={handleSubmit}
                                className="space-y-6 flex-1 flex flex-col"
                            >
                                <div className="space-y-3">
                                    <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                                        {t("amountLabel")}
                                    </label>
                                    <div className="group relative">
                                        <input
                                            type="number"
                                            placeholder="0"
                                            value={amount}
                                            onChange={(e) =>
                                                setAmount(e.target.value)
                                            }
                                            className="w-full bg-[#0b1113] border-0 focus:ring-2 focus:ring-[#a9d8bf]/25 rounded-[22px] h-24 text-4xl font-semibold text-center text-white outline-none transition-all neu-in"
                                            autoFocus
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                                        {t("categoryLabel")}
                                    </label>
                                    <div className="flex flex-wrap gap-2.5">
                                        {CATEGORIES.map((cat) => (
                                            <button
                                                key={cat.id}
                                                type="button"
                                                onClick={() =>
                                                    setCategory(cat.id)
                                                }
                                                className={`relative flex items-center gap-2 px-4 py-2.5 rounded-full border-0 transition-all neu-press ${
                                                    category === cat.id
                                                        ? "bg-[#0b1113] neu-in"
                                                        : "bg-[#0e1618] neu-out-sm hover:bg-[#101a1c]"
                                                }`}
                                            >
                                                <span>{cat.icon}</span>
                                                <span
                                                    className={`text-xs font-semibold ${category === cat.id ? "text-[#a9d8bf]" : "text-white/70"}`}
                                                >
                                                    {cat.name}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                                        {t("noteLabel")}
                                    </label>
                                    <div className="relative group">
                                        <MessageSquare className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
                                        <input
                                            value={note}
                                            onChange={(e) =>
                                                setNote(e.target.value)
                                            }
                                            placeholder={t("notePlaceholder")}
                                            className="w-full h-14 pl-12 pr-5 bg-[#0b1113] border-0 rounded-full text-sm text-white placeholder:text-white/30 outline-none transition-all focus:ring-2 focus:ring-[#a9d8bf]/25 neu-in"
                                        />
                                    </div>
                                </div>

                                <div className="mt-auto pt-8">
                                    <Button className="w-full h-16 rounded-full text-base font-semibold gap-3 group border-0 bg-[#e8ece9] text-[#0a0f11] neu-out neu-press hover:bg-white hover:text-[#0a0f11]">
                                        {t("submitBtn")}{" "}
                                        <CornerDownLeft className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
