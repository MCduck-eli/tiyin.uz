"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import NeuralField from "@/components/neuralField";
import {
    advanceMotion,
    createConveyor,
    createNoise,
    layoutViewport,
    NOISE_FALLBACK,
    type MotionState,
    type Project,
} from "@/lib/webglUtils";

const SECTIONS = [
    { id: "dashboard", path: "" },
    { id: "expenses", path: "/expenses" },
    { id: "goals", path: "/goals" },
    { id: "stocks", path: "/stocks" },
    { id: "news", path: "/news" },
    { id: "profile", path: "/profile" },
] as const;

const SOCIALS = [
    { label: "github", href: "https://github.com/MCduck-eli" },
    { label: "instagram", href: "https://www.instagram.com/eldor.halikov/" },
    {
        label: "linkedin",
        href: "https://www.linkedin.com/in/eldorjon-abdukholikov/?locale=ru",
    },
];

export default function Gallery() {
    const t = useTranslations("HomeGallery");
    const locale = useLocale();

    const cards: Project[] = SECTIONS.map((section, index) => ({
        order: index,
        id: section.id,
        title: t(`cards.${section.id}`),
        url: `/${locale}${section.path}`,
        image: `/gallery/${section.id}.png`,
    }));

    const appRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLElement>(null);
    const conveyorCanvasRef = useRef<HTMLCanvasElement>(null);
    const noiseCanvasRef = useRef<HTMLCanvasElement>(null);
    const cardsRef = useRef(cards);
    cardsRef.current = cards;
    const translateRef = useRef(t);
    translateRef.current = t;

    const motionRef = useRef<MotionState>({
        offset: 0,
        velocity: 0,
        present: 0,
        targetPresent: 0,
        pointerX: 0,
        pointerY: 0,
        parallaxX: 0,
        parallaxY: 0,
    });

    const [statusMsg, setStatusMsg] = useState("");
    const [isFallback, setIsFallback] = useState(false);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        const appEl = appRef.current;
        const stage = stageRef.current;
        const conveyorCanvas = conveyorCanvasRef.current;
        const noiseCanvas = noiseCanvasRef.current;
        if (!appEl || !stage || !conveyorCanvas || !noiseCanvas) return;

        const projects = cardsRef.current;
        const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
        const motion = motionRef.current;
        const count = projects.length;
        let animationFrame = 0;
        let previousTime = 0;
        let conveyor: ReturnType<typeof createConveyor> | null = null;
        let noise: ReturnType<typeof createNoise> | null = null;
        let touch: { id: number; y: number } | null = null;
        let cancelled = false;

        noise = createNoise(noiseCanvas);

        const handleNoiseContextLost = (e: Event) => {
            e.preventDefault();
            noiseCanvas.style.backgroundImage = NOISE_FALLBACK;
        };
        const handleNoiseContextRestored = () => {
            noise = createNoise(noiseCanvas);
            handleResize();
        };
        noiseCanvas.addEventListener("webglcontextlost", handleNoiseContextLost);
        noiseCanvas.addEventListener(
            "webglcontextrestored",
            handleNoiseContextRestored,
        );

        const handleResize = () => {
            noise?.resize();
            const { scale, width } = layoutViewport(innerWidth, innerHeight);
            stage.style.setProperty("--stage-scale", scale.toString());
            stage.style.setProperty("--stage-width", `${width}px`);
            conveyor?.resize(innerWidth, innerHeight);
        };

        const input = (delta: number, touchInput = false) => {
            if (!conveyor) return;
            const sensitivity = touchInput ? 0.00155 : 0.00019;
            if (reducedMotion.matches) {
                motion.offset =
                    (((motion.offset + (delta * sensitivity * 0.94) / 0.06) %
                        count) +
                        count) %
                    count;
            } else {
                motion.velocity += delta * sensitivity;
            }
            motion.targetPresent = Math.max(
                0,
                Math.min(
                    1,
                    motion.targetPresent +
                        delta * (touchInput ? 0.0024 : 0.00033),
                ),
            );
        };

        const render = (time: number) => {
            const frames = previousTime
                ? Math.min((time - previousTime) / (1000 / 60), 3)
                : 1;
            previousTime = time;
            advanceMotion(
                motion,
                frames,
                count,
                reducedMotion.matches,
            );
            noise?.draw(reducedMotion.matches ? 0 : time);
            conveyor?.draw(motion);
            animationFrame = requestAnimationFrame(render);
        };

        const initWebGL = async () => {
            const textures = await Promise.all(
                projects.map(
                    (project) =>
                        new Promise<HTMLImageElement | null>((resolve) => {
                            const image = new Image();
                            image.crossOrigin = "anonymous";
                            image.onload = () => resolve(image);
                            image.onerror = () => resolve(null);
                            image.src = project.image;
                        }),
                ),
            );
            if (cancelled) return;

            try {
                conveyor = createConveyor(conveyorCanvas, textures, projects);
                handleResize();
                setIsReady(true);
                const missing = textures.filter((image) => !image).length;
                setStatusMsg(
                    missing
                        ? translateRef.current("imagesFailed", {
                              count: missing,
                          })
                        : "",
                );
            } catch (error) {
                conveyor = null;
                setIsFallback(true);
                setIsReady(true);
                setStatusMsg(translateRef.current("webglUnavailable"));
                console.warn("Conveyor gallery:", error);
            }
        };

        initWebGL();
        handleResize();
        animationFrame = requestAnimationFrame(render);

        const onWheel = (e: WheelEvent) => {
            const unit =
                e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
            input(e.deltaY * unit);
        };

        const onPointerDown = (e: PointerEvent) => {
            if (
                !conveyor ||
                e.pointerType === "mouse" ||
                (e.target as Element).closest("a")
            )
                return;
            touch = { id: e.pointerId, y: e.clientY };
            appEl.setPointerCapture(e.pointerId);
        };

        const onPointerMove = (e: PointerEvent) => {
            if (touch?.id === e.pointerId) {
                input(touch.y - e.clientY, true);
                touch.y = e.clientY;
            } else if (e.pointerType === "mouse") {
                motion.pointerX = (e.clientX / innerWidth) * 2 - 1;
                motion.pointerY = (e.clientY / innerHeight) * 2 - 1;
            }
        };

        const onPointerUp = () => (touch = null);
        const onPointerCancel = () => (touch = null);
        const onPointerLeave = () => {
            motion.pointerX = motion.pointerY = 0;
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (!conveyor || !["ArrowDown", "ArrowUp"].includes(e.key)) return;
            e.preventDefault();
            const direction = e.key === "ArrowDown" ? 1 : -1;
            if (reducedMotion.matches) {
                motion.offset =
                    (((motion.offset + direction) % count) + count) % count;
            } else {
                motion.velocity += (direction * 0.06) / 0.94;
            }
            motion.targetPresent = Math.max(
                0,
                Math.min(1, motion.targetPresent + direction * 0.12),
            );
        };
        const onVisibilityChange = () => {
            cancelAnimationFrame(animationFrame);
            previousTime = 0;
            if (!document.hidden)
                animationFrame = requestAnimationFrame(render);
        };

        window.addEventListener("wheel", onWheel, { passive: true });
        window.addEventListener("resize", handleResize);
        window.addEventListener("keydown", onKeyDown);
        document.addEventListener("visibilitychange", onVisibilityChange);

        appEl.addEventListener("pointerdown", onPointerDown);
        appEl.addEventListener("pointermove", onPointerMove);
        appEl.addEventListener("pointerup", onPointerUp);
        appEl.addEventListener("pointercancel", onPointerCancel);
        appEl.addEventListener("lostpointercapture", onPointerUp);
        appEl.addEventListener("pointerleave", onPointerLeave);

        return () => {
            cancelled = true;
            cancelAnimationFrame(animationFrame);
            window.removeEventListener("wheel", onWheel);
            window.removeEventListener("resize", handleResize);
            window.removeEventListener("keydown", onKeyDown);
            document.removeEventListener(
                "visibilitychange",
                onVisibilityChange,
            );
            appEl.removeEventListener("pointerdown", onPointerDown);
            appEl.removeEventListener("pointermove", onPointerMove);
            appEl.removeEventListener("pointerup", onPointerUp);
            appEl.removeEventListener("pointercancel", onPointerCancel);
            appEl.removeEventListener("lostpointercapture", onPointerUp);
            appEl.removeEventListener("pointerleave", onPointerLeave);
            noiseCanvas.removeEventListener(
                "webglcontextlost",
                handleNoiseContextLost,
            );
            noiseCanvas.removeEventListener(
                "webglcontextrestored",
                handleNoiseContextRestored,
            );
        };
    }, [locale]);

    return (
        <div
            className="fixed inset-0 z-40 overflow-hidden bg-black text-white"
            style={{
                fontFamily:
                    "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
            }}
        >
            <main
                ref={stageRef}
                aria-label={t("stageAria")}
                className="absolute left-1/2 top-1/2 isolate h-[1080px] w-[var(--stage-width,100vw)] -translate-x-1/2 -translate-y-1/2 overflow-hidden bg-black"
                style={{ scale: "var(--stage-scale,1)" }}
            >
                <NeuralField />

                <canvas
                    ref={noiseCanvasRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[9] h-full w-full bg-[128px_128px] opacity-[0.22] mix-blend-soft-light"
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(38%_32%_at_50%_46%,rgba(255,255,255,0.085),transparent_70%)]"
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[9] bg-gradient-to-b from-transparent from-40% via-[rgba(0,0,0,0.12)] via-68% to-[rgba(0,0,0,0.65)] to-100%"
                />
            </main>

            <div
                id="app"
                ref={appRef}
                role="region"
                aria-label={t("exploreAria")}
                className={`fixed inset-0 z-[11] ${
                    isFallback
                        ? "overflow-y-auto touch-pan-y px-6 pb-[60px] pt-[100px]"
                        : "touch-none"
                }`}
            >
                <canvas
                    ref={conveyorCanvasRef}
                    aria-hidden="true"
                    className={`block h-full w-full drop-shadow-[20px_32px_28px_rgba(0,0,0,0.56)] max-sm:drop-shadow-[8px_14px_12px_rgba(0,0,0,0.5)] ${
                        isFallback ? "hidden" : ""
                    }`}
                />

                {!isReady && !isFallback && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-6">
                        {[0, 1, 2].map((slot) => (
                            <div
                                key={slot}
                                className="h-[42vh] w-[24vw] animate-pulse rounded-2xl bg-white/[0.06]"
                            />
                        ))}
                    </div>
                )}

                <div
                    className={
                        isFallback
                            ? "static grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-6"
                            : "pointer-events-none absolute inset-0"
                    }
                >
                    {cards.map((project) => (
                        <Link
                            key={project.id}
                            href={project.url}
                            aria-label={t("openSection", {
                                title: project.title,
                            })}
                            className={
                                isFallback
                                    ? "static whitespace-normal text-[14px] hover:opacity-65 focus-visible:outline focus-visible:outline-1 focus-visible:outline-white focus-visible:outline-offset-4"
                                    : "absolute h-[1px] w-[1px] overflow-hidden whitespace-nowrap [clip-path:inset(50%)] focus-visible:[clip-path:none] focus-visible:bottom-6 focus-visible:left-1/2 focus-visible:h-auto focus-visible:w-auto focus-visible:-translate-x-1/2 focus-visible:bg-[#141414] focus-visible:px-[18px] focus-visible:py-3 focus-visible:whitespace-nowrap pointer-events-auto"
                            }
                        >
                            {isFallback && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={project.image}
                                    alt={project.title}
                                    draggable={false}
                                    className="block aspect-[4/3] w-full object-contain"
                                />
                            )}
                            <span className={isFallback ? "block pt-2" : ""}>
                                {project.title}
                            </span>
                        </Link>
                    ))}
                </div>
            </div>

            <nav
                aria-label={t("linksAria")}
                className="fixed right-4 top-[84px] z-20 flex items-center gap-[11px] text-[16px] leading-[19px] max-md:right-3 max-md:text-[12px] max-md:leading-[18px] max-[520px]:left-3 max-[520px]:right-auto max-[520px]:top-auto max-[520px]:bottom-16"
            >
                {SOCIALS.map((social, index) => (
                    <span key={social.label} className="flex items-center gap-[11px]">
                        {index > 0 && <span className="opacity-40">/</span>}
                        <a
                            href={social.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group relative text-white/55 transition-colors duration-[220ms] hover:text-white/90 focus-visible:text-white/90"
                        >
                            {social.label}
                            <span className="absolute bottom-[-4px] left-0 right-0 h-[1px] origin-right scale-x-0 bg-current transition-transform duration-[260ms] group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100 motion-reduce:transition-none" />
                        </a>
                    </span>
                ))}
            </nav>

            {statusMsg && (
                <p
                    className="fixed bottom-4 left-4 z-30 m-0 text-[14px] text-white"
                    role="status"
                >
                    {statusMsg}
                </p>
            )}
        </div>
    );
}
