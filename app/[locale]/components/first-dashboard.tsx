"use client";

import { Calendar, TrendingUp, Wallet, Zap } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { motion, type Variants } from "framer-motion";
import { AddExpenseModal } from "@/components/dashboard/add-expense-modal";
import { CreateAccountModal } from "@/components/dashboard/create-account-modal";
import { SalaryNotificationModal } from "@/components/SalaryNotificationModal";
import { SalaryDayCard } from "@/components/dashboard/salary-day-card";
import { supabase } from "@/lib/supabase";
import { CategoryPreview } from "@/components/dashboard/category-preview";
import DashboardCard from "./dashboard-card";
import { ExpenseChart } from "./dashboard-chart";
import AllCost from "./all-cost";
import { TotalExpenseCounter } from "./total-expense-counter";
import { AICounselor } from "@/components/ai-counselor";
import { GoalsList } from "@/components/dashboard/goals-list";
import MaqsadCard from "./maqsad-card";
import { useTranslations } from "next-intl";
import DashboardBtn from "./dashboard-btn";

interface DashboardProps {
    initialBalance?: number;
    expenses?: any[];
    monthlyLimit?: number;
    currency?: string;
}

const revealItem: Variants = {
    hidden: { opacity: 0, y: 28, scale: 0.985 },
    show: (index: number) => ({
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            type: "spring",
            stiffness: 170,
            damping: 26,
            mass: 0.8,
            delay: index * 0.09,
        },
    }),
};

const revealViewport = { once: true, amount: 0.15 } as const;

export default function FirstDashboard({
    initialBalance: propInitialBalance = 0,
    expenses: propExpenses = [],
    monthlyLimit = 0,
    currency: propCurrency = "UZS",
}: DashboardProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isSetupOpen, setIsSetupOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);
    const [view, setView] = useState<"dashboard" | "history">("dashboard");
    const [salaryDay, setSalaryDay] = useState<number | null>(null);
    const [salaryStartDate, setSalaryStartDate] = useState<string | null>(null);
    const [userStats, setUserStats] = useState({
        balance: propInitialBalance,
        currency: propCurrency,
    });
    const [localExpenses, setLocalExpenses] = useState<any[]>(propExpenses);
    const [goals, setGoals] = useState<any[]>([]);
    const [userName, setUserName] = useState<string>("");
    const t = useTranslations("DashboardCard");

    const handleSaveAccount = async (data: any) => {
        const {
            data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const { error } = await supabase.from("profiles").upsert({
            id: user.id,
            full_name: user.user_metadata?.full_name || "",
            initial_balance: data.balance,
            currency: data.currency,
            has_setup: true,
        });

        if (error) {
            console.error("Xatolik:", error.message);
            return;
        }
        await fetchDashboardData();
        setIsSetupOpen(false);
    };

    const fetchGoals = async () => {
        const {
            data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase
            .from("goals")
            .select("*")
            .order("created_at", { ascending: false });
        if (data) setGoals(data);
    };

    const fetchDashboardData = async () => {
        const {
            data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
            setIsLoading(false);
            return;
        }

        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        try {
            await supabase
                .from("expenses")
                .delete()
                .eq("user_id", user.id)
                .lt("date", sixMonthsAgo.toISOString());
        } catch {}

        const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .maybeSingle();

        const localSavedDate =
            typeof window !== "undefined"
                ? localStorage.getItem(`salary_start_date_${user.id}`)
                : null;

        if (profile) {
            setUserStats({
                balance: Number(profile.initial_balance) || 0,
                currency: profile.currency || "UZS",
            });
            setUserName(
                profile.full_name ||
                    user.user_metadata?.full_name ||
                    user.email?.split("@")[0] ||
                    "",
            );
            setSalaryDay(
                profile.salary_day ? Number(profile.salary_day) : null,
            );
            setSalaryStartDate(
                profile.salary_start_date || localSavedDate || null,
            );
            if (!profile.has_setup) setIsSetupOpen(true);
        } else {
            setUserName(
                user.user_metadata?.full_name ||
                    user.email?.split("@")[0] ||
                    "",
            );
            setSalaryDay(null);
            setSalaryStartDate(localSavedDate || null);
            setIsSetupOpen(true);
        }

        const { data: expenses } = await supabase
            .from("expenses")
            .select("*")
            .eq("user_id", user.id)
            .order("date", { ascending: false });

        if (expenses) setLocalExpenses(expenses);
        await fetchGoals();
        setIsLoading(false);
    };

    useEffect(() => {
        setIsMounted(true);
        fetchDashboardData();
    }, []);

    const handleAddExpense = async (newExpense: any) => {
        const {
            data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
            .from("expenses")
            .insert([{ ...newExpense, user_id: user.id }])
            .select()
            .single();

        if (!error && data) {
            setLocalExpenses((prev) => [data, ...prev]);
        }
    };

    const handleDeleteExpense = async (id: string) => {
        const { error } = await supabase.from("expenses").delete().eq("id", id);

        if (!error) {
            setLocalExpenses((prev) => prev.filter((exp) => exp.id !== id));
        }
    };

    const getCurrencySymbol = (code: string) => {
        switch (code) {
            case "USD":
                return "$";
            case "RUB":
                return "₽";
            default:
                return "so'm";
        }
    };

    const currentCycleExpenses = useMemo(() => {
        if (!salaryStartDate) {
            const now = new Date();
            return localExpenses.filter((e) => {
                const d = new Date(e.date);
                return (
                    d.getMonth() === now.getMonth() &&
                    d.getFullYear() === now.getFullYear()
                );
            });
        }
        const startTime = new Date(salaryStartDate).getTime();
        return localExpenses.filter(
            (e) => new Date(e.date).getTime() >= startTime,
        );
    }, [localExpenses, salaryStartDate]);

    const chartData = useMemo(() => {
        const now = new Date();
        const daysInMonth = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            0,
        ).getDate();
        const days = Array.from({ length: daysInMonth }, (_, i) => ({
            date: (i + 1).toString(),
            fullDate: new Date(now.getFullYear(), now.getMonth(), i + 1)
                .toISOString()
                .split("T")[0],
            amount: 0,
        }));
        currentCycleExpenses.forEach((exp) => {
            const expDate = new Date(exp.date).toISOString().split("T")[0];
            const dayEntry = days.find((d) => d.fullDate === expDate);
            if (dayEntry) dayEntry.amount += Number(exp.amount) || 0;
        });
        return days;
    }, [currentCycleExpenses]);

    const monthlyTotal = useMemo(() => {
        return currentCycleExpenses.reduce(
            (sum, item) => sum + (Number(item.amount) || 0),
            0,
        );
    }, [currentCycleExpenses]);

    const currentBalance = Math.max(0, userStats.balance - monthlyTotal);
    const budgetLeft =
        monthlyLimit > 0 ? Math.max(0, monthlyLimit - monthlyTotal) : 0;
    const budgetPercent =
        monthlyLimit > 0 ? Math.round((budgetLeft / monthlyLimit) * 100) : 0;
    const savingsRate =
        userStats.balance > 0
            ? Math.max(
                  0,
                  Math.round(
                      ((userStats.balance - monthlyTotal) / userStats.balance) *
                          100,
                  ),
              )
            : 0;

    const cumulativeSpend = useMemo(() => {
        const totals: number[] = [];
        for (let index = 0; index < chartData.length; index += 1) {
            const previous = index === 0 ? 0 : totals[index - 1];
            totals.push(previous + (Number(chartData[index].amount) || 0));
        }
        return totals;
    }, [chartData]);

    const statSeries = useMemo(() => {
        const balance = userStats.balance;
        return {
            balance: cumulativeSpend.map((spent) =>
                Math.max(0, balance - spent),
            ),
            spent: chartData.map((day) => Number(day.amount) || 0),
            budget:
                monthlyLimit > 0
                    ? cumulativeSpend.map((spent) =>
                          Math.max(0, monthlyLimit - spent),
                      )
                    : [],
            savings: cumulativeSpend.map((spent) =>
                balance > 0
                    ? Math.max(
                          0,
                          Math.round(((balance - spent) / balance) * 100),
                      )
                    : 0,
            ),
        };
    }, [chartData, cumulativeSpend, monthlyLimit, userStats.balance]);

    const stats = [
        {
            id: "1",
            title: t("balance"),
            value: currentBalance.toLocaleString(),
            trend: currentBalance > 0 ? t("active") : "0",
            icon: <Wallet className="text-white/60" />,
            series: statSeries.balance,
        },
        {
            id: "2",
            title: t("monthlyExpense"),
            value: monthlyTotal.toLocaleString(),
            trend: `-${((monthlyTotal / (userStats.balance || 1)) * 100).toFixed(1)}%`,
            icon: <TrendingUp className="text-[#e0b871]" />,
            series: statSeries.spent,
        },
        {
            id: "3",
            title: t("budgetLeft"),
            value: budgetLeft.toLocaleString(),
            trend: `${budgetPercent}%`,
            icon: <Calendar className="text-white/50" />,
            series: statSeries.budget,
        },
        {
            id: "4",
            title: t("savings"),
            value: `${savingsRate}%`,
            trend: savingsRate > 20 ? t("good") : t("low"),
            icon: <Zap className="text-white/50" />,
            series: statSeries.savings,
        },
    ];

    if (!isMounted) return null;

    return (
        <main className="relative min-h-screen w-full text-foreground">
            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#0a0f11]">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1.6, ease: "easeOut" }}
                    className="absolute inset-0"
                >
                    <div className="absolute -left-40 -top-40 h-[560px] w-[560px] rounded-full bg-[#1f6b5a]/[0.22] blur-[150px]" />
                    <div className="absolute -right-32 top-[18%] h-[520px] w-[520px] rounded-full bg-[#6b4a1f]/[0.18] blur-[160px]" />
                    <div className="absolute -left-24 bottom-[-12%] h-[520px] w-[620px] rounded-full bg-[#1f4b6b]/[0.14] blur-[170px]" />
                </motion.div>
            </div>

            <div className="relative mx-auto flex w-full max-w-[1240px] flex-col overflow-x-clip px-5 pb-24 sm:px-8">
                <AICounselor />
                <SalaryNotificationModal
                    salaryDay={salaryDay}
                    currentBalance={currentBalance}
                    currencySymbol={getCurrencySymbol(userStats.currency)}
                    onSuccess={fetchDashboardData}
                />
                <CreateAccountModal
                    isOpen={isSetupOpen}
                    onClose={() => setIsSetupOpen(false)}
                    onSave={handleSaveAccount}
                />
                <AddExpenseModal
                    isOpen={isAddOpen}
                    onClose={() => setIsAddOpen(false)}
                    onAdd={handleAddExpense}
                />

                <motion.div
                    custom={0}
                    variants={revealItem}
                    initial="hidden"
                    whileInView="show"
                    viewport={revealViewport}
                >
                    <DashboardBtn
                        userName={userName}
                        setIsSetupOpen={setIsSetupOpen}
                        setIsAddOpen={setIsAddOpen}
                    />
                </motion.div>

                <motion.div
                    custom={1}
                    variants={revealItem}
                    initial="hidden"
                    whileInView="show"
                    viewport={revealViewport}
                >
                    <DashboardCard
                        stats={stats}
                        userStats={userStats}
                        getCurrencySymbol={getCurrencySymbol}
                    />
                </motion.div>

                <motion.div
                    custom={2}
                    variants={revealItem}
                    initial="hidden"
                    whileInView="show"
                    viewport={revealViewport}
                    className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3"
                >
                    <ExpenseChart
                        data={chartData}
                        currencySymbol={getCurrencySymbol(userStats.currency)}
                    />
                    <div className="flex min-h-0 flex-col gap-4">
                        <TotalExpenseCounter
                            expenses={currentCycleExpenses}
                            currencySymbol={getCurrencySymbol(
                                userStats.currency,
                            )}
                        />
                        <CategoryPreview
                            totalBalance={userStats.balance}
                            expenses={currentCycleExpenses}
                            currencySymbol={getCurrencySymbol(
                                userStats.currency,
                            )}
                        />
                        <SalaryDayCard
                            salaryDay={salaryDay}
                            onUpdate={(newDay) => setSalaryDay(newDay)}
                        />
                        <AllCost
                            setView={setView}
                            expenses={localExpenses}
                            handleDeleteExpense={handleDeleteExpense}
                        />
                    </div>
                </motion.div>

                <motion.div
                    custom={3}
                    variants={revealItem}
                    initial="hidden"
                    whileInView="show"
                    viewport={revealViewport}
                >
                    <MaqsadCard
                        userStats={userStats}
                        monthlyTotal={monthlyTotal}
                        getCurrencySymbol={getCurrencySymbol}
                    />
                </motion.div>

                <motion.div
                    custom={4}
                    variants={revealItem}
                    initial="hidden"
                    whileInView="show"
                    viewport={revealViewport}
                    className="mb-20 mt-6"
                >
                    <h2 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">
                        Mening faol rejalarim
                    </h2>
                    <GoalsList
                        goals={goals}
                        currency={getCurrencySymbol(userStats.currency)}
                        onUpdate={fetchGoals}
                    />
                </motion.div>
            </div>
        </main>
    );
}
