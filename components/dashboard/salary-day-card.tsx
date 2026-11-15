"use client";

import React, { useState } from "react";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import {
    Calendar,
    Pencil,
    Trash2,
    Plus,
    Loader2,
    AlertCircle,
    X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SalaryDayCardProps {
    salaryDay: number | null;
    onUpdate: (newDay: number | null) => void;
}

export function SalaryDayCard({ salaryDay, onUpdate }: SalaryDayCardProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [dayInput, setDayInput] = useState<string>(
        salaryDay ? String(salaryDay) : "",
    );
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const getDaysRemaining = (targetDay: number) => {
        const today = new Date();
        const currentDay = today.getDate();
        if (currentDay === targetDay) return 0;
        if (currentDay < targetDay) return targetDay - currentDay;
        const lastDayOfMonth = new Date(
            today.getFullYear(),
            today.getMonth() + 1,
            0,
        ).getDate();
        return lastDayOfMonth - currentDay + targetDay;
    };

    const handleOpenEdit = () => {
        setDayInput(salaryDay ? String(salaryDay) : "");
        setErrorMsg(null);
        setIsModalOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);

        const parsedDay = parseInt(dayInput, 10);
        if (isNaN(parsedDay) || parsedDay < 1 || parsedDay > 31) {
            setErrorMsg("Kun 1 dan 31 gacha bo'lishi kerak.");
            return;
        }

        setLoading(true);

        try {
            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (!user) {
                setErrorMsg("Avtorizatsiyadan o'tilmagan.");
                setLoading(false);
                return;
            }

            const { error } = await supabase
                .from("profiles")
                .update({
                    salary_day: parsedDay,
                    updated_at: new Date().toISOString(),
                })
                .eq("id", user.id);

            if (error) {
                setErrorMsg(error.message || "Saqlashda xatolik yuz berdi.");
            } else {
                onUpdate(parsedDay);
                setIsModalOpen(false);
            }
        } catch {
            setErrorMsg("Serverda xatolik yuz berdi.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm("Oylik tushish sanasini o'chirishni xohlaysizmi?")) return;
        setLoading(true);

        try {
            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (!user) {
                setLoading(false);
                return;
            }

            const { error } = await supabase
                .from("profiles")
                .update({
                    salary_day: null,
                    updated_at: new Date().toISOString(),
                })
                .eq("id", user.id);

            if (!error) {
                onUpdate(null);
            }
        } catch {
        } finally {
            setLoading(false);
        }
    };

    const daysLeft = salaryDay ? getDaysRemaining(salaryDay) : null;

    return (
        <>
            <div className="flex flex-col gap-4 rounded-[22px] border-0 bg-[#0e1618] p-5 neu-out sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                    <div className="grid h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-full bg-[#0b1113] neu-in-sm">
                        <Calendar className="h-5 w-5 shrink-0 text-[#a9d8bf]" />
                    </div>
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/45">
                                Oylik maoshi sanasi
                            </span>
                            {salaryDay && (
                                <span className="rounded-full bg-[#0b1113] px-2.5 py-1 text-[10px] font-medium text-white/60 neu-in-sm">
                                    {daysLeft === 0
                                        ? "Bugun oylik kuni!"
                                        : `${daysLeft} kun qoldi`}
                                </span>
                            )}
                        </div>
                        <h3 className="text-[15px] font-semibold tracking-tight text-white">
                            {salaryDay
                                ? `Har oyning ${salaryDay}-sanasida`
                                : "Oylik sanasi belgilanmagan"}
                        </h3>
                    </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center pl-14 sm:pl-0">
                    {salaryDay ? (
                        <>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleOpenEdit}
                                disabled={loading}
                                className="h-10 px-4 rounded-full font-bold text-xs gap-1.5 border-0 bg-[#0e1618] text-white/80 neu-out-sm neu-press hover:bg-[#101a1c] hover:text-white"
                            >
                                <Pencil className="w-3.5 h-3.5 shrink-0 text-[#a9d8bf]" />
                                Tahrirlash
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleDelete}
                                disabled={loading}
                                className="h-10 px-4 rounded-full font-bold text-xs text-[#e08a76] gap-1.5 border-0 bg-[#1c1210] neu-out-sm neu-press hover:bg-[#241614] hover:text-[#e08a76]"
                            >
                                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                                O'chirish
                            </Button>
                        </>
                    ) : (
                        <Button
                            size="sm"
                            onClick={handleOpenEdit}
                            disabled={loading}
                            className="h-10 px-5 rounded-full font-bold text-xs gap-2 border-0 bg-[#e8ece9] text-[#0a0f11] neu-out neu-press hover:bg-white"
                        >
                            <Plus className="w-4 h-4 shrink-0" />
                            Sana belgilash
                        </Button>
                    )}
                </div>
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[150] bg-background/60 backdrop-blur-xl flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 10 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 10 }}
                            className="bg-[#0e1618] border-0 w-full max-w-sm rounded-[32px] p-7 relative overflow-hidden neu-out"
                        >
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="absolute top-6 right-6 grid h-9 w-9 place-items-center rounded-full bg-[#0b1113] text-muted-foreground neu-in-sm transition-colors neu-press hover:text-foreground"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <div className="flex flex-col items-center text-center mb-6">
                                <div className="w-14 h-14 rounded-full bg-[#0b1113] flex items-center justify-center text-[#a9d8bf] mb-3 neu-in">
                                    <Calendar className="w-6 h-6" />
                                </div>
                                <h2 className="text-xl font-black tracking-tight mb-1">
                                    {salaryDay
                                        ? "Oylik sanasini tahrirlash"
                                        : "Oylik sanasini belgilash"}
                                </h2>
                                <p className="text-xs text-muted-foreground font-medium max-w-[260px]">
                                    Har oy maoshingiz tushadigan aniq kunni (1 dan 31 gacha) kiriting.
                                </p>
                            </div>

                            {errorMsg && (
                                <div className="flex items-center gap-2 p-4 rounded-[18px] bg-[#2a1512] text-[#e08a76] text-xs border-0 neu-out-sm mb-4">
                                    <AlertCircle className="h-4 w-4 shrink-0" />
                                    <p>{errorMsg}</p>
                                </div>
                            )}

                            <form onSubmit={handleSave} className="space-y-4">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="salary_day_input"
                                        className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
                                    >
                                        Oylik tushish kuni (1 - 31)
                                    </Label>
                                    <Input
                                        id="salary_day_input"
                                        type="number"
                                        min={1}
                                        max={31}
                                        step={1}
                                        required
                                        placeholder="Masalan: 5"
                                        value={dayInput}
                                        onChange={(e) => setDayInput(e.target.value)}
                                        className="h-14 rounded-full bg-[#0b1113] border-0 text-base font-semibold text-center text-white neu-in focus-visible:ring-2 focus-visible:ring-[#a9d8bf]/25 focus-visible:border-transparent"
                                        autoFocus
                                    />
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setIsModalOpen(false)}
                                        className="w-1/2 h-12 rounded-full font-bold text-xs border-0 bg-[#0e1618] text-white/75 neu-out-sm neu-press hover:bg-[#101a1c] hover:text-white"
                                    >
                                        Bekor qilish
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={loading}
                                        className="w-1/2 h-12 rounded-full font-bold text-xs border-0 bg-[#e8ece9] text-[#0a0f11] neu-out neu-press hover:bg-white"
                                    >
                                        {loading ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            "Saqlash"
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
