import { useEffect, useRef, useState } from "react";
import { camera, drawPixels, drawPrint, easeOut, grain, loadLayers, mix, type Box, type Layers } from "./drawPrint";

const SQUARE = 24;
const markers = ["#ffd84d", "#ff8b6d", "#9cc7ff", "#8fd19c", "#d9c6ff"];
const FACING: Record<string, number> = { "pocket-scooter": 0.95, "geometric-planter": 0.3, "token-trays": -0.5 };
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Props = {
  id: string;
  picture: string;
  alt?: string;
  /** Show the pixel art version. */
  pixels?: boolean;
  /** How much of the print is built, 0 to 1. */
  grow?: number;
  /** Drag to turn it. */
  turn?: boolean;
  /** Pointer colors in squares of the paper. */
  doodle?: boolean;
  /** Mark the real height beside the drawing. */
  measure?: boolean;
  /** Where the print stands, given the canvas size. */
  place?: (w: number, h: number) => Box;
};

export function PixelSketch({ id, picture, alt = "", pixels = false, grow = 1, turn = false, doodle = false, measure = false, place }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const want = useRef({ pixels, grow });
  const nudge = useRef<() => void>(() => undefined);
  want.current = { pixels, grow };
  useEffect(() => { nudge.current(); }, [pixels, grow]);

  useEffect(() => {
    const canvas = ref.current, context = canvas?.getContext("2d"), host = canvas?.parentElement;
    if (!canvas || !context || !host) return;
    const fine = document.createElement("canvas"), small = document.createElement("canvas");
    const fineContext = fine.getContext("2d")!, smallContext = small.getContext("2d")!;
    let gone = false, frame = 0, last = 0, seen = false, model: Layers | undefined, entered = -1;
    let W = 0, H = 0, box: Box = { x: 0, y: 0, w: 1, h: 1 }, dirty = true;
    let yaw = FACING[id] ?? 0.2, shown = 1, spread = 1, drag: { x: number; yaw: number } | undefined;
    /* How strongly each graph square is colored in right now. */
    let heat = new Float32Array(0), across = 0;
    const quick = still(), PIXEL = doodle ? 8 : 6;

    const render = () => {
      if (!model) return;
      const view = { yaw, grow: shown };
      const a = fineContext.createImageData(fine.width, fine.height); drawPrint(a, model, view, box, 1, "sketch"); fineContext.putImageData(a, 0, 0);
      const b = smallContext.createImageData(small.width, small.height); drawPixels(b, model, view, box, PIXEL); smallContext.putImageData(b, 0, 0);
      dirty = false;
    };

    const compose = () => {
      context.clearRect(0, 0, W, H);
      if (!model) return;
      context.imageSmoothingEnabled = false;
      const age = entered < 0 ? 0 : quick ? 1e6 : performance.now() - entered;
      context.drawImage(fine, 0, 0);
      /* Then swap in pixel art, one square at a time. */
      const { cx, cy, half, rise } = camera(model, box);
      for (let y = 0; y < small.height; y++) for (let x = 0; x < small.width; x++) {
        const px = x * PIXEL, py = y * PIXEL;
        if (px < cx - half - 40 || px > cx + half + 40) continue;
        const dice = grain(x + 3, y + 7), up = (cy + 40 - py) / (rise + half);
        const intro = Math.min(1, Math.max(0, 1 - (age - 620 - up * 460) / 260));
        const square = doodle ? heat[((py / SQUARE) | 0) * across + ((px / SQUARE) | 0)] ?? 0 : 0;
        const level = Math.max(intro, 1 - spread, square * 1.5);
        if (level <= 0.02 || dice > level) continue;
        const arrive = age / 520 - up * 0.75;
        if (arrive < dice * 0.35) { context.clearRect(px, py, PIXEL, PIXEL); continue; }
        context.clearRect(px, py, PIXEL, PIXEL);
        context.drawImage(small, x, y, 1, 1, px, py, PIXEL, PIXEL);
      }
      /* Colored squares go in behind the drawing, shrinking in steps as they fade. */
      if (doodle) {
        context.globalCompositeOperation = "destination-over";
        for (let i = 0; i < heat.length; i++) if (heat[i] > 0.04) {
          const col = i % across, row = (i / across) | 0, pick = grain(col, row);
          if (pick > 0.62) continue;
          const size = heat[i] > 0.36 ? SQUARE - 1 : heat[i] > 0.18 ? 15 : 7, pad = size === SQUARE - 1 ? 1 : (SQUARE - size) >> 1;
          context.fillStyle = markers[Math.floor(pick * 8) % markers.length];
          context.fillRect(col * SQUARE + pad, row * SQUARE + pad, size, size);
        }
        context.globalCompositeOperation = "source-over";
      }
      if (measure) {
        const alpha = Math.min(1, Math.max(0, (age - 1300) / 350));
        const { scale } = camera(model, box);
        const x = Math.min(W - 76, Math.round(cx + Math.max(half, (Math.hypot(model.size[0], model.size[1]) / 2) * scale) + 16)) + 0.5;
        /* Leave the height out when there is no room beside the drawing. */
        if (alpha > 0 && x > cx + half + 4) {
          const top = Math.round(cy - rise * shown) + 0.5, bottom = Math.round(cy) + 0.5;
          context.globalAlpha = alpha; context.strokeStyle = context.fillStyle = "#b93a08"; context.lineWidth = 1;
          context.beginPath();
          context.moveTo(x, bottom); context.lineTo(x, mix(bottom, top, easeOut(alpha)));
          context.moveTo(x - 6, bottom); context.lineTo(x + 6, bottom); context.moveTo(x - 6, top); context.lineTo(x + 6, top);
          context.stroke();
          context.font = '17px "Geist Pixel", sans-serif'; context.textBaseline = "middle";
          context.fillText(`${Math.round(model.h * shown)} mm`, x + 9, (top + bottom) / 2);
          context.globalAlpha = 1;
        }
      }
      canvas.dataset.ready = "true";
    };

    const tick = (now: number) => {
      frame = 0;
      if (gone || !model) return;
      const goal = want.current, passed = Math.min(60, now - (last || now - 16));
      last = now;
      if (entered < 0) { entered = now; shown = goal.grow; spread = goal.pixels ? 0 : 1; }
      const target = goal.pixels ? 0 : 1;
      if (quick) { shown = goal.grow; spread = target; dirty = true; }
      else {
        const grown = Math.abs(goal.grow - shown) < 0.004 ? goal.grow : mix(shown, goal.grow, 1 - Math.exp(-passed / 45));
        if (grown !== shown) { shown = grown; dirty = true; }
        spread = target > spread ? Math.min(1, spread + passed / 420) : Math.max(0, spread - passed / 280);
      }
      let warm = false;
      for (let i = 0; i < heat.length; i++) if (heat[i] > 0) { heat[i] = Math.max(0, heat[i] - passed / 1300); warm = true; }
      if (dirty) render();
      compose();
      if (!quick && (now - entered < 1750 || (seen && (shown !== goal.grow || spread !== target || warm)))) frame = requestAnimationFrame(tick);
      else last = 0;
    };
    const wake = () => { if (!frame && model && !gone) frame = requestAnimationFrame(tick); };
    nudge.current = wake;

    const size = () => {
      const w = Math.floor(host.clientWidth), h = Math.floor(host.clientHeight);
      if (w < 8 || h < 8 || (w === W && h === H)) return;
      W = w; H = h;
      canvas.width = fine.width = w; canvas.height = fine.height = h;
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      small.width = Math.ceil(w / PIXEL); small.height = Math.ceil(h / PIXEL);
      across = Math.ceil(w / SQUARE); heat = new Float32Array(doodle ? across * Math.ceil(h / SQUARE) : 0);
      box = place ? place(w, h) : { x: 0, y: 0, w, h };
      dirty = true;
      if (entered >= 0) { render(); compose(); }
    };
    const resized = new ResizeObserver(size); resized.observe(host); size();
    const watcher = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen && !model) loadLayers(id).then((data) => { if (!gone) { model = data; wake(); } }).catch(() => { if (!gone) setFailed(true); });
      else if (seen) wake();
    }, { threshold: 0.1 });
    watcher.observe(canvas);
    void document.fonts?.ready.then(() => { if (!gone && entered >= 0) wake(); });

    const color = (event: PointerEvent) => {
      if (!doodle || quick || drag) return;
      const at = canvas.getBoundingClientRect(), col = Math.floor((event.clientX - at.left) / SQUARE), row = Math.floor((event.clientY - at.top) / SQUARE);
      for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) {
        const c = col + x, r = row + y, far = Math.hypot(x, y);
        if (c < 0 || r < 0 || c >= across || far > 2.3) continue;
        const i = r * across + c;
        if (i < heat.length) heat[i] = Math.max(heat[i], 1 - far * 0.3);
      }
      wake();
    };
    const down = (event: PointerEvent) => {
      const at = canvas.getBoundingClientRect(), x = event.clientX - at.left;
      if (x < box.x) return;
      drag = { x: event.clientX, yaw }; canvas.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => { if (drag) { yaw = drag.yaw - (event.clientX - drag.x) / 130; dirty = true; wake(); } };
    const up = () => { drag = undefined; };
    host.addEventListener("pointermove", color);
    if (turn) { canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); }
    return () => {
      gone = true; cancelAnimationFrame(frame); resized.disconnect(); watcher.disconnect();
      host.removeEventListener("pointermove", color);
      canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up);
    };
  }, [id, turn, doodle, measure, place]);

  if (failed) return <img className="pp-sketch-fallback" src={picture} alt={alt} />;
  return <canvas ref={ref} className={`pp-sketch${turn ? " turns" : ""}`} {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })} />;
}

/* A tiny pixel art version of a print. */
export function Sprite({ id, width, height }: { id: string; width: number; height: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let gone = false;
    loadLayers(id).then((model) => {
      const context = ref.current?.getContext("2d");
      if (gone || !context) return;
      const image = context.createImageData(width, height);
      drawPixels(image, model, { yaw: FACING[id] ?? 0.2, grow: 1 }, { x: 0, y: 0, w: width, h: height }, 1);
      context.putImageData(image, 0, 0);
    }).catch(() => undefined);
    return () => { gone = true; };
  }, [id, width, height]);
  return <canvas ref={ref} width={width} height={height} aria-hidden="true" />;
}

const icons: Record<string, string[]> = {
  app: ["kkkkkkkkkkkk","kyrgwwwwwwwk","kkkkkkkkkkkk","kwwwwwwwwwwk","kwwwwbbwwwwk","kwwwbbbbwwwk","kwwwBbbBwwwk","kwwwBBBBwwwk","kwwwwBBwwwwk","kwwwwwwwwwwk","kkkkkkkkkkkk","............"],
  file: ["..kkkkkkk...","..kwwwwwkk..","..kwwwwwkwk.","..kwwwwwkkk.","..kwwwwwwwk.","..kwwrrwwwk.","..kwrrrrwwk.","..kwwrrwwwk.","..kwwrrwwwk.","..kwwwwwwwk.","..kkkkkkkkk.","............"],
  slice: [".....kk.....","...kkyykk...",".kkyyyyyykk.",".kYkkyykkYk.","..kkYkkYkk..",".kkggkkggkk.",".kGkkggkkGk.","..kkGkkGkk..",".kkbbkkbbkk.",".kBBkbbkBBk.","...kkBBkk...",".....kk....."],
  plate: ["......y.....","......y.....","...yyyyyyy..","......y.....","......y.....","............",".kkkkkkkkkk.","kwwwwwwwwwwk","kggggggggggk",".kkkkkkkkkk.","..k......k..","............"],
  print: ["kkkkkkkkkkkk","kYYYYYYYYYYk","kkkkkkkkkkkk","....kwwk....","....kwwk....",".....kk.....",".....r......","....rrrr....","...rrrrrr...","...RRRRRR...","kkkkkkkkkkkk","kggggggggggk"],
};
const paints: Record<string, string> = { k: "#18201d", w: "#ffffff", y: "#ffd84d", Y: "#e0a516", r: "#ff8b6d", R: "#d9512f", g: "#8fd19c", G: "#3f9561", b: "#9cc7ff", B: "#3f78d6" };
export function PixelIcon({ name }: { name: string }) {
  return <svg className="pp-icon" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">{icons[name].flatMap((row, y) => [...row].map((key, x) => key !== "." && <rect key={`${x} ${y}`} x={x} y={y} width="1.02" height="1.02" fill={paints[key]} />))}</svg>;
}
