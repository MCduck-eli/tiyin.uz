"use client";

import React, { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import AuthForm from "./auth-form";

export default function AuthSwitcher({
    initialType,
    locale,
}: {
    initialType: "login" | "register";
    locale: string;
}) {
    const [isRightPanelActive, setIsRightPanelActive] = useState(
        initialType === "register",
    );
    const [isPillWide, setIsPillWide] = useState(false);
    const tNav = useTranslations("Navbar");
    const t = useTranslations("AuthPage");

    useEffect(() => {
        setIsRightPanelActive(initialType === "register");
    }, [initialType]);

    const toggleMode = (mode: "login" | "register") => {
        const nextActive = mode === "register";
        if (nextActive === isRightPanelActive) return;
        setIsRightPanelActive(nextActive);
        setIsPillWide(true);
        window.setTimeout(() => setIsPillWide(false), 300);
        window.history.replaceState(null, "", `/${locale}/${mode}`);
    };

    const overlayCta = `rounded-full border-2 border-white/90 bg-black/40 text-white text-xs font-black py-3.5 tracking-widest uppercase backdrop-blur-md shadow-2xl cursor-pointer transition-all duration-300 ease-in-out hover:bg-white hover:text-black active:scale-95 ${
        isPillWide ? "w-[250px]" : "w-[200px]"
    }`;

    return (
        <div className="flex min-h-[calc(100svh-9rem)] flex-col items-center justify-center px-4 py-10">
            <div className="w-full max-w-[420px] mb-4 lg:hidden">
                <div className="flex rounded-full border border-border bg-muted/80 p-1">
                    <button
                        type="button"
                        onClick={() => toggleMode("login")}
                        className={`flex-1 rounded-full py-2.5 text-center text-sm font-extrabold transition-all ${
                            !isRightPanelActive
                                ? "bg-white text-black shadow-md"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        {tNav("login")}
                    </button>
                    <button
                        type="button"
                        onClick={() => toggleMode("register")}
                        className={`flex-1 rounded-full py-2.5 text-center text-sm font-extrabold transition-all ${
                            isRightPanelActive
                                ? "bg-white text-black shadow-md"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        {tNav("register")}
                    </button>
                </div>
            </div>

            <div className="relative min-h-[560px] w-full max-w-[920px] overflow-hidden rounded-[28px] border border-border bg-card shadow-2xl lg:h-[620px]">
                <div
                    className={`flex w-full flex-col items-center justify-center bg-card px-6 py-10 transition-transform duration-[600ms] ease-in-out sm:px-12 lg:absolute lg:top-0 lg:left-0 lg:h-full lg:w-[60%] lg:px-10 lg:py-0 ${
                        isRightPanelActive
                            ? "relative z-[5] lg:translate-x-[66.7%]"
                            : "max-lg:hidden lg:translate-x-0 lg:z-[1] lg:pointer-events-none"
                    }`}
                >
                    <div
                        className={`w-full max-w-[380px] transition-opacity duration-[300ms] ease-in-out ${
                            isRightPanelActive
                                ? "opacity-100 delay-[300ms]"
                                : "opacity-0 delay-0"
                        }`}
                    >
                        <h1 className="mb-6 text-center text-3xl font-black tracking-tight text-foreground">
                            {tNav("getStarted")}
                        </h1>
                        <AuthForm type="register" />
                    </div>
                </div>

                <div
                    className={`flex w-full flex-col items-center justify-center bg-card px-6 py-10 transition-all duration-[600ms] ease-in-out sm:px-12 lg:absolute lg:top-0 lg:left-0 lg:h-full lg:w-[60%] lg:px-10 lg:py-0 ${
                        isRightPanelActive
                            ? "max-lg:hidden lg:translate-x-[20%] lg:opacity-0 lg:z-[1] lg:pointer-events-none"
                            : "relative z-[2] lg:translate-x-0 lg:opacity-100"
                    }`}
                >
                    <div className="w-full max-w-[380px]">
                        <h1 className="mb-6 text-center text-3xl font-black tracking-tight text-foreground">
                            {tNav("login")}
                        </h1>
                        <AuthForm type="login" />
                    </div>
                </div>

                <div
                    className={`absolute top-0 left-[60%] z-[9] hidden h-full w-[40%] overflow-hidden transition-transform duration-[600ms] ease-in-out lg:block ${
                        isRightPanelActive ? "-translate-x-[150%]" : "translate-x-0"
                    }`}
                >
                    <div
                        className={`relative -left-[150%] h-full w-[250%] overflow-hidden border-x border-white/10 bg-[#080c14] text-white transition-transform duration-[600ms] ease-in-out ${
                            isRightPanelActive ? "translate-x-[50%]" : "translate-x-0"
                        }`}
                    >
                        <div
                            className="pointer-events-none absolute inset-0 scale-105 bg-cover bg-center opacity-55 mix-blend-screen"
                            style={{ backgroundImage: "url('/auth_overlay_bg.jpg')" }}
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/75 via-black/45 to-black/85" />
                        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-black/40 to-black/90" />

                        <div
                            className={`absolute top-0 right-[60%] z-10 flex h-full w-[368px] flex-col items-center justify-center px-8 text-center transition-transform duration-[600ms] ease-in-out ${
                                isRightPanelActive
                                    ? "translate-x-[25%]"
                                    : "-translate-x-[12%]"
                            }`}
                        >
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-lg font-black shadow-xl backdrop-blur-md">
                                T
                            </div>
                            <h2 className="mb-3 text-3xl font-black text-white drop-shadow-md">
                                {t("welcomeBack")}
                            </h2>
                            <p className="mb-8 max-w-[280px] text-sm leading-relaxed text-white/80 drop-shadow-sm">
                                {t("alreadyHave")}
                            </p>
                            <button
                                type="button"
                                onClick={() => toggleMode("login")}
                                className={overlayCta}
                            >
                                {tNav("login")}
                            </button>
                        </div>

                        <div
                            className={`absolute top-0 right-0 z-10 flex h-full w-[368px] flex-col items-center justify-center px-8 text-center transition-transform duration-[600ms] ease-in-out ${
                                isRightPanelActive
                                    ? "translate-x-[35%]"
                                    : "translate-x-0"
                            }`}
                        >
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-lg font-black shadow-xl backdrop-blur-md">
                                T
                            </div>
                            <h2 className="mb-3 text-3xl font-black text-white drop-shadow-md">
                                {t("helloFriend")}
                            </h2>
                            <p className="mb-8 max-w-[280px] text-sm leading-relaxed text-white/80 drop-shadow-sm">
                                {t("needAccount")}
                            </p>
                            <button
                                type="button"
                                onClick={() => toggleMode("register")}
                                className={overlayCta}
                            >
                                {tNav("register")}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
