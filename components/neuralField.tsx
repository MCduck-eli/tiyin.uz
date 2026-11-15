"use client";

import { useEffect, useRef } from "react";

type Node = { x: number; y: number; vx: number; vy: number; r: number };
type Pulse = { from: number; to: number; t: number; speed: number };

export default function NeuralField() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const element = canvasRef.current;
        if (!element) return;
        const canvas: HTMLCanvasElement = element;
        const context = canvas.getContext("2d");
        if (!context) return;
        const ctx: CanvasRenderingContext2D = context;

        const reduced = matchMedia("(prefers-reduced-motion: reduce)");
        let width = 0;
        let height = 0;
        let nodes: Node[] = [];
        let pulses: Pulse[] = [];
        let frame = 0;
        let last = 0;
        let timer = 0;

        const reach = () =>
            Math.max(110, Math.min(width, height) * 0.24);

        function seed() {
            const count = Math.max(
                26,
                Math.min(84, Math.round((width * height) / 26000)),
            );
            nodes = Array.from({ length: count }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.06,
                vy: (Math.random() - 0.5) * 0.06,
                r: 0.6 + Math.random() * 1.4,
            }));
            pulses = [];
        }

        function resize() {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = canvas.clientWidth;
            height = canvas.clientHeight;
            canvas.width = Math.max(1, Math.round(width * ratio));
            canvas.height = Math.max(1, Math.round(height * ratio));
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            seed();
        }

        function paint(dt: number) {
            const span = reach();
            if (reduced.matches) dt = 0;

            for (const node of nodes) {
                node.x += node.vx * dt;
                node.y += node.vy * dt;
                if (node.x < -span) node.x = width + span;
                if (node.x > width + span) node.x = -span;
                if (node.y < -span) node.y = height + span;
                if (node.y > height + span) node.y = -span;
            }

            ctx.clearRect(0, 0, width, height);
            ctx.lineWidth = 1;

            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const dx = nodes[i].x - nodes[j].x;
                    const dy = nodes[i].y - nodes[j].y;
                    const squared = dx * dx + dy * dy;
                    if (squared > span * span) continue;
                    const alpha = (1 - Math.sqrt(squared) / span) * 0.13;
                    ctx.strokeStyle = `rgba(148,178,255,${alpha})`;
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    ctx.stroke();
                }
            }

            for (const node of nodes) {
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(206,222,255,0.42)";
                ctx.fill();
            }

            if (pulses.length < 6 && frame % 22 === 0) {
                const from = Math.floor(Math.random() * nodes.length);
                let to = -1;
                let best = span * span;
                for (let j = 0; j < nodes.length; j++) {
                    if (j === from) continue;
                    const dx = nodes[from].x - nodes[j].x;
                    const dy = nodes[from].y - nodes[j].y;
                    const squared = dx * dx + dy * dy;
                    if (squared < best) {
                        best = squared;
                        to = j;
                    }
                }
                if (to >= 0)
                    pulses.push({
                        from,
                        to,
                        t: 0,
                        speed: 0.011 + Math.random() * 0.013,
                    });
            }

            pulses = pulses.filter((pulse) => pulse.t < 1);
            for (const pulse of pulses) {
                pulse.t += pulse.speed * dt;
                const head = nodes[pulse.from];
                const tail = nodes[pulse.to];
                if (!head || !tail) continue;
                const t = Math.min(1, Math.max(0, pulse.t));
                const x = head.x + (tail.x - head.x) * t;
                const y = head.y + (tail.y - head.y) * t;
                const glow = Math.sin(Math.PI * t);
                const halo = ctx.createRadialGradient(x, y, 0, x, y, 16);
                halo.addColorStop(0, `rgba(198,218,255,${0.45 * glow})`);
                halo.addColorStop(1, "rgba(198,218,255,0)");
                ctx.fillStyle = halo;
                ctx.beginPath();
                ctx.arc(x, y, 16, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function step(time: number) {
            const dt = last ? Math.min((time - last) / (1000 / 60), 3) : 1;
            last = time;
            frame += 1;
            paint(dt);
            timer = requestAnimationFrame(step);
        }

        function start() {
            if (timer || reduced.matches) return;
            last = 0;
            timer = requestAnimationFrame(step);
        }

        function stop() {
            if (!timer) return;
            cancelAnimationFrame(timer);
            timer = 0;
        }

        const handleVisibility = () => {
            if (document.hidden) stop();
            else start();
        };
        const handleMotionChange = () => {
            stop();
            paint(0);
        };

        resize();
        paint(0);
        start();

        window.addEventListener("resize", resize);
        document.addEventListener("visibilitychange", handleVisibility);
        reduced.addEventListener("change", handleMotionChange);

        return () => {
            stop();
            window.removeEventListener("resize", resize);
            document.removeEventListener("visibilitychange", handleVisibility);
            reduced.removeEventListener("change", handleMotionChange);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
        />
    );
}
