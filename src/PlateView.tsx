import { useEffect, useRef, useState } from "react";
import type { Stage } from "./plate";

type Props = {
  id: string;
  picture: string;
  alt?: string;
  plate: string;
  /** Keeps turning slowly on its own. */
  spin?: boolean;
  /** Turns while this is true, then settles back. */
  hover?: boolean;
  /** How much is built, 0 to 1. */
  built?: number;
  /** Change this to build it again. */
  again?: number;
  /** Show a row of blocks that fills up as the pieces land. */
  score?: boolean;
  /** Drag to turn it. */
  drag?: boolean;
};

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const TURN = Math.PI * 2;

/** A print, dropped piece by piece onto its plate. */
export function PlateView({ id, picture, alt = "", plate, spin = false, hover = false, built = 1, again = 0, score = false, drag = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const want = useRef({ spin, hover, built });
  const tally = useRef<HTMLSpanElement>(null), replay = useRef<() => void>(() => undefined);
  const nudge = useRef<() => void>(() => undefined);
  want.current = { spin, hover, built };
  useEffect(() => { nudge.current(); }, [spin, hover, built]);

  useEffect(() => { if (again) replay.current(); }, [again]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let quick = still(), slow = 0;
    let gone = false, asked = false, seen = false, frame = 0, last = 0, stage: Stage | undefined;
    let time = 0, landed = quick, yaw = 0, speed = 0, held: { x: number; yaw: number } | undefined, dirty = true;

    const points = () => {
      const row = tally.current;
      if (!row || !stage) return;
      const [got, all] = stage.count(time);
      if (row.childElementCount !== all) row.replaceChildren(...Array.from({ length: all }, () => document.createElement("i")));
      [...row.children].forEach((block, at) => block.classList.toggle("on", at < got));
    };

    const tick = (now: number) => {
      frame = 0;
      if (gone || !stage) return;
      const passed = Math.min(0.05, (now - (last || now - 16)) / 1000), goal = want.current, end = goal.built * stage.length;
      /* A computer that can't keep up gets the finished print without the motion. */
      if (last && now - last > 180 && ++slow > 12) quick = true;
      last = now;
      const before = time;
      if (quick) time = end;
      else if (!landed) { time = Math.min(end, time + passed); landed = time >= end; }
      else time = Math.abs(end - time) < 0.004 ? end : time + (end - time) * (1 - Math.exp(-passed * 14));
      const pace = quick || held ? 0 : goal.hover ? 1.15 : goal.spin ? 0.2 : 0;
      speed += (pace - speed) * (1 - Math.exp(-passed * 5));
      const turned = yaw;
      if (Math.abs(speed) > 0.002) yaw += speed * passed; else speed = 0;
      /* Coming to rest: finish the turn at the best angle. */
      if (!pace && !held && !drag && !goal.spin && !quick) {
        const home = stage.rest + Math.ceil((yaw - stage.rest - 0.02) / TURN) * TURN, short = home - yaw > Math.PI ? home - TURN : home;
        yaw = Math.abs(short - yaw) < 0.002 ? short : yaw + (short - yaw) * (1 - Math.exp(-passed * 4));
      }
      const moving = time !== before || yaw !== turned || speed !== 0;
      if (moving || dirty) { dirty = false; if (!stage.draw(canvas, time, yaw)) { setFailed(true); return; } canvas.dataset.ready = "true"; canvas.dataset.built = (time / stage.length).toFixed(2); points(); }
      if (seen && (moving || pace || time !== end)) frame = requestAnimationFrame(tick); else last = 0;
    };
    const wake = () => { if (!frame && stage && !gone) frame = requestAnimationFrame(tick); };
    nudge.current = wake;
    replay.current = () => { if (stage && !quick) { time = 0; landed = false; dirty = true; wake(); } };

    const size = () => {
      const sharp = Math.min(2, window.devicePixelRatio || 1), w = Math.round(canvas.clientWidth * sharp), h = Math.round(canvas.clientHeight * sharp);
      if (!w || !h || (w === canvas.width && h === canvas.height)) return;
      canvas.width = w; canvas.height = h; dirty = true;
      if (stage && canvas.dataset.ready) stage.draw(canvas, time, yaw); else wake();
    };
    const resized = new ResizeObserver(size); resized.observe(canvas); size();

    const watcher = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (!seen) return;
      if (asked) { wake(); return; }
      asked = true;
      import("./plate").then(async ({ Stage: Build, loadBuild }) => {
        const pieces = await loadBuild(id);
        if (gone) return;
        stage = new Build(id, pieces, plate); yaw = stage.rest - (want.current.spin && !quick ? 0.7 : 0); wake();
      }).catch(() => { if (!gone) setFailed(true); });
    }, { threshold: 0.15 });
    watcher.observe(canvas);

    const down = (event: PointerEvent) => { held = { x: event.clientX, yaw }; canvas.setPointerCapture(event.pointerId); };
    const move = (event: PointerEvent) => { if (held) { yaw = held.yaw + (event.clientX - held.x) / 130; dirty = true; wake(); } };
    const up = () => { held = undefined; wake(); };
    if (drag) { canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); }
    return () => {
      gone = true; cancelAnimationFrame(frame); resized.disconnect(); watcher.disconnect(); stage?.dispose();
      canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up);
    };
  }, [id, plate, drag]);

  if (failed) return <img className="pp-plate-fallback" src={picture} alt={alt} />;
  return <>{score && <span className="pp-tally" ref={tally} aria-hidden="true" />}<canvas ref={ref} className={`pp-plate${drag ? " turns" : ""}`} {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })} /></>;
}
