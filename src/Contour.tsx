import { useEffect, useRef, useState } from "react";
import { drawLayers, drawTerrain, easeInOut, easeOut, loadLayers, mix, type Layers, type View } from "./contours";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FACING: Record<string, number> = { "pocket-scooter": 0.95, "geometric-planter": 0.3, "token-trays": -0.5 };

/* Sizes a canvas in whole pixel blocks and calls back when that changes. */
function fit(canvas: HTMLCanvasElement, block: number, changed: () => void) {
  const measure = () => {
    const box = canvas.parentElement!.getBoundingClientRect();
    const w = Math.max(8, Math.ceil(box.width / block)), h = Math.max(8, Math.ceil(box.height / block));
    canvas.style.width = `${w * block}px`; canvas.style.height = `${h * block}px`;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    changed();
  };
  const observer = new ResizeObserver(measure);
  observer.observe(canvas.parentElement!);
  measure();
  return () => observer.disconnect();
}

export type ContourProps = { id: string; picture: string; alt?: string; block?: number; map?: boolean; grow?: number; turn?: boolean };

export function Contour({ id, picture, alt = "", block = 2, map = false, grow = 1, turn = false }: ContourProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const wanted = useRef({ map, grow });
  const nudge = useRef<() => void>(() => undefined);
  wanted.current = { map, grow };

  useEffect(() => { nudge.current(); }, [map, grow]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let gone = false, frame = 0, model: Layers | undefined, visible = false, entered = still();
    let begun = 0, last = 0;
    const view: View = { tilt: entered ? 1 : 0, yaw: FACING[id] ?? 0.2, grow: entered ? 1 : 0 };
    let shown = 1;
    let drag: { x: number; yaw: number } | undefined;

    const paint = () => {
      if (!model) return;
      const image = context.createImageData(canvas.width, canvas.height);
      drawLayers(image, model, { ...view, grow: Math.min(view.grow, shown) });
      context.putImageData(image, 0, 0);
      canvas.dataset.ready = "true";
    };
    const tick = (now: number) => {
      frame = 0;
      if (gone || !model) return;
      const goal = wanted.current;
      if (still()) { entered = true; Object.assign(view, { tilt: goal.map ? 0 : 1, grow: 1 }); shown = goal.grow; paint(); return; }
      if (!entered) {
        begun ||= now;
        const age = now - begun;
        view.grow = easeOut(Math.min(1, age / 700));
        view.tilt = easeInOut(Math.min(1, Math.max(0, (age - 350) / 900)));
        if (age >= 1250) entered = true;
        shown = goal.grow;
      } else {
        const pull = 1 - Math.exp(-Math.min(50, now - (last || now - 16)) / 95);
        view.grow = 1;
        const tilt = goal.map ? 0 : 1;
        view.tilt = Math.abs(tilt - view.tilt) < 0.004 ? tilt : mix(view.tilt, tilt, pull);
        shown = Math.abs(goal.grow - shown) < 0.004 ? goal.grow : mix(shown, goal.grow, Math.min(1, pull * 2));
      }
      last = now;
      paint();
      if (!entered || (visible && (view.tilt !== (goal.map ? 0 : 1) || shown !== goal.grow))) frame = requestAnimationFrame(tick);
      else last = 0;
    };
    const wake = () => { if (!frame && model && (visible || still())) frame = requestAnimationFrame(tick); };
    nudge.current = wake;

    const stopFit = fit(canvas, block, () => { if (entered) paint(); });
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !model) loadLayers(id).then((data) => { if (!gone) { model = data; wake(); } }).catch(() => { if (!gone) setFailed(true); });
      else if (visible) wake();
    }, { threshold: 0.15 });
    watcher.observe(canvas);

    const down = (event: PointerEvent) => { drag = { x: event.clientX, yaw: view.yaw }; canvas.setPointerCapture(event.pointerId); };
    const move = (event: PointerEvent) => { if (drag) { view.yaw = drag.yaw - (event.clientX - drag.x) / 130; if (!frame) paint(); } };
    const up = () => { drag = undefined; };
    if (turn) {
      canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
    }
    return () => {
      gone = true; cancelAnimationFrame(frame); stopFit(); watcher.disconnect();
      canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up);
    };
  }, [id, block, turn]);

  if (failed) return <img className="pp-contour-fallback" src={picture} alt={alt} />;
  return <canvas ref={canvasRef} className={`pp-contour${turn ? " turns" : ""}`} {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })} />;
}

export function Terrain({ night = false, block = 3, quiet }: { night?: boolean; block?: number; quiet?: "hero" | "band" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, context = canvas?.getContext("2d"), host = canvas?.parentElement;
    if (!canvas || !context || !host) return;
    let frame = 0, visible = false, last = 0;
    const hill = { x: 0, y: 0, power: 0, goal: 0 };
    const calm = quiet && ((x: number, y: number) => {
      const small = canvas.width * block < 820;
      if (small) return Math.min(1, Math.max(0, y / canvas.height - (quiet === "hero" ? 0.44 : 0.8)) / 0.14);
      return Math.min(1, Math.max(0, x / canvas.width - 0.4) / 0.2);
    });
    const paint = (time: number) => {
      const image = context.createImageData(canvas.width, canvas.height);
      drawTerrain(image, time / 1000 + 20, night
        ? { line: [52, 66, 60], strong: [94, 120, 108], calm, hill }
        : { line: [226, 214, 201], strong: [214, 178, 148], calm, hill });
      context.putImageData(image, 0, 0);
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 66) return;
      last = now;
      hill.power = mix(hill.power, hill.goal, 0.16);
      paint(now);
    };
    const stopFit = fit(canvas, block, () => paint(0));
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible && !still()) frame = requestAnimationFrame(tick);
    });
    watcher.observe(canvas);
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      hill.x = (event.clientX - box.left) / block; hill.y = (event.clientY - box.top) / block; hill.goal = 1;
    };
    const leave = () => { hill.goal = 0; };
    host.addEventListener("pointermove", move); host.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(frame); stopFit(); watcher.disconnect(); host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); };
  }, [night, block, quiet]);
  return <canvas ref={ref} className="pp-terrain" aria-hidden="true" />;
}
