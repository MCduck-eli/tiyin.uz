"use client";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Trash2, Trophy, TrendingUp, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useTranslations } from "next-intl";

interface Goal {
    id: string;
    title: string;
    target_price: number;
    is_completed: boolean;
    created_at: string;
    ai_monthly_income: number;
    ai_expected_daily_expenses: number;
    actual_daily_spending: number;
}

interface GoalsListProps {
    goals: Goal[];
    currency: string;
    onUpdate: () => void;
}

export function GoalsList({ goals, currency, onUpdate }: GoalsListProps) {
    const t = useTranslations("GoalsList");

    const handleDelete = async (id: string) => {
        const { error } = await supabase.from("goals").delete().eq("id", id);
        if (!error) onUpdate();
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {goals.map((goal, index) => {
                const income = goal.ai_monthly_income || 0;
                const expectedExp = goal.ai_expected_daily_expenses || 0;
                const actualExp = goal.actual_daily_spending || 0;
                const target = goal.target_price || 1;

                const dailyIncome = income / 30;
                const expectedDailySaving = dailyIncome - expectedExp;
                const actualDailySaving = dailyIncome - actualExp;

                const daysPassed = Math.max(
                    1,
                    Math.floor(
                        (new Date().getTime() -
                            new Date(goal.created_at || new Date()).getTime()) /
                            (1000 * 60 * 60 * 24),
                    ),
                );

                const totalCalculatedSaved = actualDailySaving * daysPassed;

                const progress =
                    Math.min(
                        100,
                        Math.max(0, (totalCalculatedSaved / target) * 100),
                    ) || 0;

                const isLosingGround = actualDailySaving < expectedDailySaving;

                return (
                    <motion.div
                        key={goal.id}
                        initial={{ opacity: 0, y: 24, scale: 0.97 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                            type: "spring",
                            stiffness: 170,
                            damping: 25,
                            mass: 0.8,
                            delay: index * 0.1,
                        }}
                    >
                        <Card className="relative overflow-hidden rounded-[24px] border-0 bg-[#0e1618] p-6 ring-0 neu-out">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h4 className="text-[15px] font-semibold tracking-tight flex items-center gap-2 text-white">
                                        {goal.title || t("defaultTitle")}{" "}
                                        {goal.is_completed && (
                                            <Trophy
                                                className="text-[#e0b871]"
                                                size={16}
                                            />
                                        )}
                                    </h4>
                                    <p className="mt-1 text-[10px] font-medium text-white/40 uppercase tracking-[0.12em]">
                                        {t("prediction")}:{" "}
                                        {actualDailySaving > 0
                                            ? Math.ceil(
                                                  (target -
                                                      totalCalculatedSaved) /
                                                      actualDailySaving,
                                              )
                                            : "∞"}{" "}
                                        {t("days")}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleDelete(goal.id)}
                                    className="rounded-full border-0 bg-[#0e1618] text-[#e08a76] neu-out-sm neu-press hover:bg-[#101a1c] hover:text-[#e08a76]"
                                >
                                    <Trash2 size={18} />
                                </Button>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-2.5">
                                    <div className="flex justify-between items-end text-[10px] font-semibold uppercase tracking-[0.12em]">
                                        <span className="flex items-center gap-1 text-white/45">
                                            {t("aiProgress")}
                                        </span>
                                        <span
                                            className={
                                                isLosingGround
                                                    ? "text-[#e08a76]"
                                                    : "text-[#a9d8bf]"
                                            }
                                        >
                                            {progress.toFixed(1)}%
                                        </span>
                                    </div>
                                    <Progress
                                        value={progress}
                                        className={`h-3 rounded-full bg-[#0b1113] border-0 neu-in [&>div]:rounded-full ${isLosingGround ? "[&>div]:bg-[#e08a76]" : "[&>div]:bg-[#a9d8bf]"}`}
                                    />
                                </div>
                                <div
                                    className={`p-5 rounded-[20px] flex items-center justify-between border-0 neu-out-sm ${isLosingGround ? "bg-[#241614]" : "bg-[#101d19]"}`}
                                >
                                    <div className="flex items-center gap-3">
                                        {isLosingGround ? (
                                            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#0b1113] neu-in-sm">
                                                <AlertCircle
                                                    className="text-[#e08a76]"
                                                    size={18}
                                                />
                                            </span>
                                        ) : (
                                            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#0b1113] neu-in-sm">
                                                <TrendingUp
                                                    className="text-[#a9d8bf]"
                                                    size={18}
                                                />
                                            </span>
                                        )}
                                        <div>
                                            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/45">
                                                {t("todayStatus")}
                                            </p>
                                            <p className="text-sm font-semibold text-white">
                                                {isLosingGround
                                                    ? t("statusLosing")
                                                    : t("statusWinning")}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/35">
                                            {t("dailyBalance")}
                                        </p>
                                        <p
                                            className={`text-sm font-semibold tabular-nums ${actualDailySaving >= 0 ? "text-[#a9d8bf]" : "text-[#e08a76]"}`}
                                        >
                                            {actualDailySaving.toFixed(0)}{" "}
                                            {currency}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center text-[10px] font-semibold uppercase tracking-[0.08em] text-white/40">
                                    <span>
                                        {t("target")}: {target.toLocaleString()}{" "}
                                        {currency}
                                    </span>
                                    <span>
                                        {t("virtualSaved")}:{" "}
                                        {totalCalculatedSaved.toLocaleString(
                                            undefined,
                                            {
                                                maximumFractionDigits: 0,
                                            },
                                        )}{" "}
                                        {currency}
                                    </span>
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                );
            })}
        </div>
    );
}
