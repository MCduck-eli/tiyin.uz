"use client";

import React, { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale, useTranslations } from "next-intl";
import { FcGoogle } from "react-icons/fc";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import PasswordStrength from "./password-strength";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

interface AuthFormProps {
    type: "login" | "register";
}

export default function AuthForm({ type }: AuthFormProps) {
    const t = useTranslations("AuthModal");
    const locale = useLocale();
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [view, setView] = useState<"auth" | "forgot">("auth");

    const isPasswordStrong = (p: string) => {
        return (
            p.length >= 8 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p)
        );
    };

    const handleGoogleAuth = async () => {
        setErrorMsg(null);
        setSuccessMsg(null);

        const redirectUrl =
            typeof window !== "undefined"
                ? `${window.location.origin}/${locale}/auth/callback`
                : `/${locale}/auth/callback`;

        await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: redirectUrl,
                queryParams: {
                    access_type: "offline",
                    prompt: "consent",
                },
            },
        });
    };

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg(null);
        setSuccessMsg(null);

        if (
            type === "register" &&
            view === "auth" &&
            !isPasswordStrong(password)
        ) {
            setErrorMsg(t("passwordWeak"));
            return;
        }

        setLoading(true);

        try {
            if (view === "forgot") {
                const { error } = await supabase.auth.resetPasswordForEmail(
                    email,
                    {
                        redirectTo: `${window.location.origin}/reset-password`,
                    },
                );
                if (error) setErrorMsg(error.message);
                else setSuccessMsg(t("resetSent"));
            } else if (type === "register") {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/${locale}/auth/callback`,
                        data: { full_name: fullName },
                    },
                });

                if (error) {
                    setErrorMsg(error.message);
                } else if (data.user && data.user.identities?.length === 0) {
                    setErrorMsg(t("emailExists"));
                } else if (data.session) {
                    router.push(`/${locale}`);
                } else {
                    setSuccessMsg(t("confirmSent"));
                }
            } else {
                const { error } =
                    await supabase.auth.signInWithPassword({
                        email,
                        password,
                    });

                if (error) {
                    setErrorMsg(t("invalidLogin"));
                } else {
                    router.push(`/${locale}`);
                }
            }
        } catch {
            setErrorMsg("Server error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            {errorMsg && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 text-destructive text-sm border border-destructive/20">
                    <AlertCircle className="h-4 w-4" />
                    <p>{errorMsg}</p>
                </div>
            )}

            {successMsg && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm border border-emerald-500/20">
                    <CheckCircle2 className="h-4 w-4" />
                    <p>{successMsg}</p>
                </div>
            )}

            {!successMsg && (
                <>
                    {view === "auth" && (
                        <Button
                            variant="outline"
                            onClick={handleGoogleAuth}
                            type="button"
                            className="w-full rounded-xl h-11 border-border bg-background/50 hover:bg-muted font-medium flex items-center gap-2"
                        >
                            <FcGoogle className="w-5 h-5" />
                            {t("googleContinue")}
                        </Button>
                    )}

                    {view === "auth" && (
                        <div className="relative py-2">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-border"></span>
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-background px-2 text-muted-foreground">
                                    {t("or")}
                                </span>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleAuth} className="space-y-4">
                        <AnimatePresence initial={false}>
                            {type === "register" && view === "auth" && (
                                <motion.div
                                    key="fullName"
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.32 }}
                                    className="overflow-hidden"
                                >
                                    <div className="space-y-2 pb-4">
                                        <Label htmlFor="fullName">
                                            {t("fullNameLabel")}
                                        </Label>
                                        <Input
                                            id="fullName"
                                            type="text"
                                            autoComplete="name"
                                            className="rounded-xl bg-muted/50 border-none"
                                            value={fullName}
                                            onChange={(e) =>
                                                setFullName(e.target.value)
                                            }
                                            required
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                        <div className="space-y-2">
                            <Label htmlFor="email">{t("emailLabel")}</Label>
                            <Input
                                id="email"
                                type="email"
                                autoComplete="email"
                                className="rounded-xl bg-muted/50 border-none"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        {view === "auth" && (
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <Label htmlFor="password">
                                        {t("passwordLabel")}
                                    </Label>
                                    <button
                                        type="button"
                                        onClick={() => setView("forgot")}
                                        className="text-xs text-primary hover:underline"
                                    >
                                        {t("forgotBtn")}
                                    </button>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    autoComplete="current-password"
                                    className="rounded-xl bg-muted/50 border-none"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    required
                                />
                                <AnimatePresence initial={false}>
                                    {type === "register" && (
                                        <motion.div
                                            key="strength"
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{
                                                height: "auto",
                                                opacity: 1,
                                            }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.32 }}
                                            className="overflow-hidden"
                                        >
                                            <PasswordStrength
                                                password={password}
                                            />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}
                        <Button
                            type="submit"
                            className="w-full rounded-xl h-11 font-medium"
                            disabled={loading}
                        >
                            {loading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : view === "forgot" ? (
                                t("send")
                            ) : type === "login" ? (
                                t("loginSubmit")
                            ) : (
                                t("registerSubmit")
                            )}
                        </Button>
                        {view === "forgot" && (
                            <Button
                                variant="ghost"
                                type="button"
                                onClick={() => setView("auth")}
                                className="w-full text-xs"
                            >
                                {t("back")}
                            </Button>
                        )}
                    </form>
                </>
            )}

            {successMsg && (
                <Button
                    onClick={() => router.push(`/${locale}/login`)}
                    className="w-full rounded-xl h-11"
                >
                    {t("gotIt")}
                </Button>
            )}
        </div>
    );
}
