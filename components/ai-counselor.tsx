"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, X, Send, MessageSquare, Loader2 } from "lucide-react";

interface Message {
    role: "user" | "ai";
    content: string;
}

export const AICounselor = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState<string>("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg: Message = { role: "user", content: input };
        const currentHistory = [...messages, userMsg];

        setMessages(currentHistory);
        setInput("");
        setIsLoading(true);

        try {
            const response = await fetch("/api/ai", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    message: input,
                    history: messages,
                }),
            });

            const data = await response.json();

            const aiMsg: Message = { role: "ai", content: data.reply };
            setMessages((prev) => [...prev, aiMsg]);
        } catch (error) {
            const errorMsg: Message = {
                role: "ai",
                content:
                    "Kechirasiz, texnik nosozlik. Iltimos, @e_halikov ga murojaat qiling.",
            };
            setMessages((prev) => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <motion.button
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(true)}
                className="group fixed bottom-8 right-8 z-40 grid h-16 w-16 place-items-center rounded-full border-0 bg-[#0e1618] text-[#a9d8bf] neu-out neu-press"
            >
                <div className="absolute inset-0 rounded-full bg-[#a9d8bf] opacity-15 group-hover:hidden animate-ping" />
                <Bot className="relative z-10 w-7 h-7" />
            </motion.button>
            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 bg-background/20 backdrop-blur-sm z-50"
                        />
                        <motion.div
                            initial={{ x: "100%", opacity: 0.5 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: "100%", opacity: 0.5 }}
                            transition={{
                                type: "spring",
                                damping: 25,
                                stiffness: 200,
                            }}
                            className="fixed top-0 right-0 h-full w-full md:w-100 bg-[#0e1618] border-l border-transparent z-[60] shadow-[-30px_0_60px_rgba(0,0,0,0.6)] flex flex-col"
                        >
                            <div className="p-6 border-b border-white/[0.04] flex items-center justify-between bg-[#0c1213]">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-[#0b1113] neu-in-sm flex items-center justify-center group-hover:rotate-12 transition-transform">
                                        <span className="text-[#a9d8bf] font-bold text-sm">
                                            T
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="font-black uppercase tracking-tighter text-sm">
                                            Tiyin AI
                                        </h3>
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                                                Maslahatchi tayyor
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="grid h-9 w-9 place-items-center rounded-full bg-[#0e1618] neu-out-sm neu-press transition-colors hover:text-foreground"
                                >
                                    <X className="w-5 h-5 text-muted-foreground" />
                                </button>
                            </div>

                            <div
                                ref={scrollRef}
                                className="flex-1 overflow-y-auto p-6 space-y-4"
                            >
                                {messages.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                                        <div className="w-20 h-20 rounded-full bg-[#0b1113] flex items-center justify-center mb-2 neu-in">
                                            <MessageSquare className="w-10 h-10 text-[#a9d8bf]/40" />
                                        </div>
                                        <h4 className="text-xl font-black uppercase italic tracking-tighter">
                                            Qanday yordam bera olaman?
                                        </h4>
                                        <p className="text-xs text-muted-foreground font-medium leading-relaxed max-w-[250px]">
                                            Bozor tahlili, xarajatlar tahlili
                                            yoki moliyaviy rejalashtirish
                                            bo'yicha savollaringizni bering.
                                        </p>
                                    </div>
                                ) : (
                                    messages.map((msg, i) => (
                                        <div
                                            key={i}
                                            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                                        >
                                            <div
                                                className={`max-w-[85%] p-4 rounded-[20px] text-sm font-medium ${
                                                    msg.role === "user"
                                                        ? "bg-[#e8ece9] text-[#0a0f11] neu-out-sm"
                                                        : "bg-[#0b1113] text-white/80 neu-in-sm"
                                                }`}
                                            >
                                                {msg.content}
                                            </div>
                                        </div>
                                    ))
                                )}
                                {isLoading && (
                                    <div className="flex justify-center">
                                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                    </div>
                                )}
                            </div>

                            <div className="p-6 border-t border-white/[0.04] bg-[#0c1213]">
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={input}
                                        onChange={(e) =>
                                            setInput(e.target.value)
                                        }
                                        onKeyDown={(e) =>
                                            e.key === "Enter" && handleSend()
                                        }
                                        placeholder="Savolingizni yozing..."
                                        className="w-full bg-[#0b1113] border-0 rounded-full py-4 px-5 pr-16 text-sm font-medium text-white placeholder:text-white/30 neu-in focus:outline-none focus:ring-2 focus:ring-[#a9d8bf]/20 transition-all"
                                    />
                                    <button
                                        onClick={handleSend}
                                        disabled={isLoading}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 grid h-11 w-11 place-items-center rounded-full border-0 bg-[#0e1618] text-[#a9d8bf] neu-out-sm neu-press disabled:opacity-50"
                                    >
                                        <Send className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};
