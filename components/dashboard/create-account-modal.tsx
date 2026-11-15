"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Coins, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const CURRENCIES = [
    { code: "UZS", symbol: "so'm" },
    { code: "USD", symbol: "$" },
    { code: "RUB", symbol: "₽" },
];

interface CreateAccountProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: { balance: number; currency: string }) => Promise<void>;
}

export function CreateAccountModal({
    isOpen,
    onClose,
    onSave,
}: CreateAccountProps) {
    const [balance, setBalance] = useState("");
    const [currency, setCurrency] = useState("UZS");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const numBalance = parseFloat(balance);

        if (isNaN(numBalance) || loading) return;

        setLoading(true);
        try {
            await onSave({ balance: numBalance, currency });
            onClose();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="fixed inset-0 z-[150] bg-background/60 backdrop-blur-xl flex items-center justify-center p-4"
                >
                    <motion.div
                        initial={{ scale: 0.95, y: 10 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.95, y: 10 }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-[#0e1618] border-0 w-full max-w-md rounded-[36px] p-8 relative overflow-hidden neu-out"
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            className="absolute top-6 right-6 grid h-10 w-10 place-items-center rounded-full bg-[#0b1113] text-white/50 neu-in-sm transition-colors neu-press hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex flex-col items-center text-center mb-8">
                            <div className="w-16 h-16 rounded-full bg-[#0b1113] flex items-center justify-center text-[#a9d8bf] mb-4 neu-in">
                                <Coins className="w-7 h-7" />
                            </div>
                            <h2 className="text-2xl font-semibold tracking-tight mb-1 text-white">
                                Hisobni sozlash
                            </h2>
                            <p className="text-sm text-white/40 font-medium">
                                Balans va valyutani tanlang.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2.5">
                                <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40 ml-2">
                                    Valyuta
                                </label>
                                <div className="grid grid-cols-3 gap-1.5 bg-[#0b1113] p-2 rounded-full neu-in">
                                    {CURRENCIES.map((c) => (
                                        <button
                                            key={c.code}
                                            type="button"
                                            disabled={loading}
                                            onClick={() => setCurrency(c.code)}
                                            className={`py-3 rounded-full transition-all neu-press ${
                                                currency === c.code
                                                    ? "bg-[#e8ece9] text-[#0a0f11] neu-out-sm"
                                                    : "text-white/45 hover:text-white/75"
                                            }`}
                                        >
                                            <span className="text-sm font-semibold">
                                                {c.code}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-2.5">
                                <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40 ml-2">
                                    Boshlang'ich mablag'
                                </label>
                                <div className="relative group">
                                    <Input
                                        type="number"
                                        placeholder="0"
                                        disabled={loading}
                                        className="h-16 text-3xl font-semibold bg-[#0b1113] border-0 rounded-full px-7 text-white transition-all placeholder:text-white/20 focus-visible:ring-2 focus-visible:ring-[#a9d8bf]/25 focus-visible:border-transparent neu-in"
                                        value={balance}
                                        onChange={(e) =>
                                            setBalance(e.target.value)
                                        }
                                        autoFocus
                                        required
                                    />
                                    <div className="absolute right-7 top-1/2 -translate-y-1/2 font-semibold text-lg text-[#a9d8bf]/60">
                                        {
                                            CURRENCIES.find(
                                                (c) => c.code === currency,
                                            )?.symbol
                                        }
                                    </div>
                                </div>
                            </div>
                            <Button
                                type="submit"
                                disabled={loading || !balance}
                                className="w-full h-14 rounded-full text-base font-semibold gap-2 border-0 bg-[#e8ece9] text-[#0a0f11] neu-out neu-press hover:bg-white hover:text-[#0a0f11]"
                            >
                                {loading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        <Check className="w-5 h-5" /> Saqlash
                                    </>
                                )}
                            </Button>
                        </form>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
