import { getTranslations } from "next-intl/server";

export default async function AuthVisual({
    locale,
    reserveCta = false,
}: {
    locale: string;
    reserveCta?: boolean;
}) {
    const t = await getTranslations({ locale, namespace: "AuthPage" });

    return (
        <div className="relative isolate h-full min-h-[520px] w-full overflow-hidden bg-[#05060a] text-white will-change-transform transform-gpu">
            <svg
                role="img"
                aria-label={t("visualAria")}
                focusable="false"
                viewBox="0 0 600 900"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 h-full w-full pointer-events-none will-change-transform"
            >
                <defs>
                    <linearGradient id="av-rim" x1="0" y1="1" x2="1" y2="0">
                        <stop offset="0%" stopColor="#35c6d6" />
                        <stop offset="100%" stopColor="#4c8dff" />
                    </linearGradient>
                    <linearGradient id="av-bar" x1="0" y1="1" x2="0" y2="0">
                        <stop offset="0%" stopColor="#35c6d6" stopOpacity="0.05" />
                        <stop offset="100%" stopColor="#4c8dff" stopOpacity="0.32" />
                    </linearGradient>
                    <radialGradient id="av-glow" cx="50%" cy="42%" r="58%">
                        <stop offset="0%" stopColor="#8fb6ff" stopOpacity="0.3" />
                        <stop offset="60%" stopColor="#2a3f6b" stopOpacity="0.08" />
                        <stop offset="100%" stopColor="#05060a" stopOpacity="0" />
                    </radialGradient>
                </defs>

                <rect width="600" height="900" fill="#05060a" />
                <rect width="600" height="900" fill="url(#av-glow)" />

                <g stroke="#ffffff" strokeOpacity="0.05" strokeWidth="1">
                    <line x1="0" y1="640" x2="600" y2="640" />
                    <line x1="0" y1="540" x2="600" y2="540" />
                    <line x1="0" y1="440" x2="600" y2="440" />
                    <line x1="0" y1="340" x2="600" y2="340" />
                    <line x1="0" y1="240" x2="600" y2="240" />
                </g>

                <g fill="url(#av-bar)">
                    <rect x="60" y="620" width="56" height="150" rx="14" />
                    <rect x="146" y="574" width="56" height="196" rx="14" />
                    <rect x="232" y="520" width="56" height="250" rx="14" />
                    <rect x="318" y="452" width="56" height="318" rx="14" />
                    <rect x="404" y="392" width="56" height="378" rx="14" />
                    <rect x="490" y="316" width="56" height="454" rx="14" />
                </g>

                <path
                    d="M88 596 C 150 596 160 548 174 548 C 210 548 236 494 260 494 C 300 494 326 428 346 428 C 386 428 412 368 432 368 C 470 368 494 292 518 292"
                    stroke="url(#av-rim)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.25"
                    className="blur-[8px]"
                />
                <path
                    d="M88 596 C 150 596 160 548 174 548 C 210 548 236 494 260 494 C 300 494 326 428 346 428 C 386 428 412 368 432 368 C 470 368 494 292 518 292"
                    stroke="url(#av-rim)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                />
                <circle cx="518" cy="292" r="20" fill="#4c8dff" opacity="0.3" className="blur-[10px]" />
                <circle cx="518" cy="292" r="7" fill="#eaf3ff" />

                <g transform="translate(120 246)">
                    <circle r="54" fill="#0b1220" stroke="url(#av-rim)" strokeWidth="3" />
                    <circle r="40" fill="none" stroke="#8fb6ff" strokeOpacity="0.28" strokeWidth="1.5" />
                    <path
                        d="M-16 -22 A 26 26 0 1 1 -22 8"
                        fill="none"
                        stroke="url(#av-rim)"
                        strokeWidth="5"
                        strokeLinecap="round"
                        opacity="0.85"
                    />
                </g>
            </svg>

            <div className="absolute inset-x-0 top-0 flex items-center gap-2 p-8">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 backdrop-blur">
                    <span className="text-sm font-black">T</span>
                </div>
                <span className="text-sm font-black tracking-tighter">
                    Tiyin.uz
                </span>
            </div>

            <div
                className={`absolute inset-0 flex flex-col justify-end gap-3 bg-gradient-to-b from-transparent via-transparent to-black/70 p-8 pt-24 ${
                    reserveCta ? "pb-28" : ""
                }`}
            >
                <p className="max-w-[92%] text-[26px] leading-tight font-black tracking-tight sm:text-[30px]">
                    {t("quote")}
                </p>
                <p className="max-w-[85%] text-sm leading-relaxed text-white/60">
                    {t("quoteSub")}
                </p>
                <div className="mt-4 flex items-center gap-2">
                    <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white/75">
                        {t("statGrowth")}
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white/75">
                        {t("statGoals")}
                    </span>
                </div>
            </div>
        </div>
    );
}
