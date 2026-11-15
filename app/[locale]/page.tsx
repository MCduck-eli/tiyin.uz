"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Gallery from "@/components/gallery";
import FirstDashboard from "./components/first-dashboard";

export default function Home() {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkUser = async () => {
            const url = new URL(window.location.href);
            const code = url.searchParams.get("code");

            if (code) {
                url.searchParams.delete("code");
                window.history.replaceState(
                    {},
                    "",
                    `${url.pathname}${url.search}`,
                );
                await supabase.auth.exchangeCodeForSession(code);
            }

            const {
                data: { session },
            } = await supabase.auth.getSession();
            setUser(session?.user ?? null);
            setLoading(false);
        };

        checkUser();

        const { data: authListener } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setUser(session?.user ?? null);
                setLoading(false);
            },
        );

        return () => authListener?.subscription.unsubscribe();
    }, []);

    if (loading) {
        return (
            <div className="fixed inset-0 z-40 flex items-center justify-center gap-6 bg-black">
                {[0, 1, 2].map((slot) => (
                    <div
                        key={slot}
                        className="h-[42vh] w-[24vw] animate-pulse rounded-2xl bg-white/[0.06]"
                    />
                ))}
            </div>
        );
    }

    if (!user) {
        return <Gallery />;
    }

    return <FirstDashboard />;
}
