"use client";

import { Button } from "@/components/ui/button";
import { PencilLine, Plus, Target } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";

interface DashboardBtnProps {
    userName: string;
    setIsSetupOpen: (open: boolean) => void;
    setIsAddOpen: (open: boolean) => void;
}

export default function DashboardBtn({
    userName,
    setIsSetupOpen,
    setIsAddOpen,
}: DashboardBtnProps) {
    const navigate = useRouter();
    const t = useTranslations("Dashboard");
    const tNav = useTranslations("Navbar");
    const locale = useLocale();

    const today = new Intl.DateTimeFormat(locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
    }).format(new Date());

    return (
        <div className="flex flex-col gap-6 pb-10 pt-12 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
                <p className="mb-4 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">
                    <span>{tNav("dashboard")}</span>
                    <span className="text-white/15">/</span>
                    <span className="text-white/55">{today}</span>
                </p>
                <h1 className="font-serif text-4xl leading-[1.05] tracking-tight text-white sm:text-[44px]">
                    {t("welcome", { name: userName || "Mehmon" })}
                </h1>
                <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-white/45">
                    {t("subtitle")}
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate.push(`/${locale}/goals`)}
                    className="h-11 rounded-full border-0 bg-[#0e1618] px-5 font-medium text-white/85 neu-out-sm neu-press hover:bg-[#101a1c] hover:text-white"
                >
                    <Target className="mr-2 h-4 w-4 text-[#a9d8bf]" />
                    {t("addTarget")}
                </Button>

                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsSetupOpen(true)}
                    className="h-11 rounded-full border-0 bg-[#0e1618] px-5 font-medium text-white/85 neu-out-sm neu-press hover:bg-[#101a1c] hover:text-white"
                >
                    <PencilLine className="mr-2 h-4 w-4 text-white/50" />
                    {t("editBalance")}
                </Button>

                <Button
                    onClick={() => setIsAddOpen(true)}
                    className="h-11 rounded-full border-0 bg-[#e8ece9] px-6 font-semibold text-[#0a0f11] neu-out neu-press hover:bg-white hover:text-[#0a0f11]"
                >
                    <Plus className="mr-1.5 h-4 w-4" />
                    {t("addExpense")}
                </Button>
            </div>
        </div>
    );
}
