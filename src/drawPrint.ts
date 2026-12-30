/* Draws a print from its real slices, either as a fine pencil sketch or as pixel art.
   Both share one camera, so they line up and can be swapped square by square. */
export type Layers = { q: number; h: number; size: [number, number, number]; colors: string[]; layers: Array<Array<[number, ...number[][]]>>; /** +1 when an outline runs clockwise around a wall, -1 the other way, doubled for holes */ turns?: number[][][] };
export type View = { yaw: number; grow: number };
export type Box = { x: number; y: number; w: number; h: number };

type RGB = [number, number, number];
const hex = (value: string): RGB => [1, 3, 5].map((at) => parseInt(value.slice(at, at + 2), 16)) as RGB;
/* top, lit side, shaded side, contour line */
const inks: Record<string, RGB[]> = {
  paper: ["#ffffff", "#dbe2dc", "#9ba8a0", "#1d2622"].map(hex),
  ink: ["#59625e", "#3b4340", "#1c2220", "#0b0f0d"].map(hex),
  sun: ["#ffd84d", "#f8c52b", "#d89a0c", "#6b4700"].map(hex),
  red: ["#ff8b6d", "#f4694a", "#c8432a", "#66180b"].map(hex),
  clay: ["#ef9a6c", "#dd7a48", "#b2552b", "#5c260c"].map(hex),
  leaf: ["#8fd19c", "#5fb577", "#2f8354", "#0e3d25"].map(hex),
  water: ["#9cc7ff", "#6aa5f7", "#3a72cf", "#10316d"].map(hex),
};
function inside(x: number, y: number, loop: number[]) {
  let hit = false;
  for (let a = loop.length - 2, b = 0; b < loop.length; a = b, b += 2)
    if (loop[a + 1] > y !== loop[b + 1] > y && x < loop[b] + ((y - loop[b + 1]) / (loop[a + 1] - loop[b + 1])) * (loop[a] - loop[b])) hit = !hit;
  return hit;
}

const cache = new Map<string, Promise<Layers>>();
export function loadLayers(id: string): Promise<Layers> {
  let job = cache.get(id);
  if (!job) {
    job = fetch(`/layers/${id}.json`).then((response) => {
      if (!response.ok) throw new Error("No layers for this print");
      return response.json() as Promise<Layers>;
    }).then((model) => ({ ...model, turns: model.layers.map((layer) => layer.map(([, ...loops]) => loops.map((loop) => {
      let area = 0;
      for (let a = loop.length - 2, b = 0; b < loop.length; a = b, b += 2) area += loop[b] * loop[a + 1] - loop[a] * loop[b + 1];
      const depth = loops.filter((other) => other !== loop && inside(loop[0], loop[1], other)).length;
      return Math.sign(area || 1) * (depth % 2 ? 2 : 1);
    }))) }));
    job.catch(() => cache.delete(id));
    cache.set(id, job);
  }
  return job;
}

export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
export const easeOut = (t: number) => 1 - (1 - t) ** 4;
/* A steady random number for a square, so textures don't flicker. */
export const grain = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const blend = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((at) => Math.round(mix(a[at], b[at], t))) as RGB;

/* Marks the flat pixel shadow, so it gets no outline. */
const SHADOW = 254;
const PITCH = 0.5, FLAT = Math.sin(PITCH), UP = Math.cos(PITCH);

/* Where the print sits inside a box, in page pixels. */
export function camera(model: Layers, box: Box) {
  const [sx, sy, sz] = model.size;
  const wide = Math.max(sx, sy, Math.hypot(sx, sy) * 0.9);
  const long = Math.min(sx, sy) / Math.max(sx, sy) < 0.7;
  const scale = Math.min((box.w * 0.88) / wide, (box.h * (long ? 0.98 : 0.86)) / (wide * FLAT + sz * UP));
  const rise = sz * UP * scale;
  return { scale, rise, half: (wide * scale) / 2, cx: box.x + box.w / 2, cy: box.y + box.h / 2 + rise / 2 };
}

function trace(x: number, y: number, x1: number, y1: number, out: number[]) {
  const dx = Math.abs(x1 - x), dy = -Math.abs(y1 - y), ax = x < x1 ? 1 : -1, ay = y < y1 ? 1 : -1;
  let error = dx + dy;
  while (x !== x1 || y !== y1) {
    out.push(x, y);
    const twice = 2 * error;
    if (twice >= dy) { error += dy; x += ax; }
    if (twice <= dx) { error += dx; y += ay; }
  }
}

export function drawPrint(image: ImageData, model: Layers, view: View, box: Box, block: number, style: "sketch" | "pixel") {
  const { width: W, height: H, data } = image;
  data.fill(0);
  const sketch = style === "sketch";
  const page = camera(model, box);
  const scale = page.scale / block, cx = page.cx / block, cy = page.cy / block;
  const cos = Math.cos(view.yaw), sin = Math.sin(view.yaw);
  const count = model.layers.length, step = page.rise / block / count;
  const shown = Math.min(count, Math.ceil(view.grow * count));
  const every = Math.max(1, Math.round(8 / Math.max(step, 0.01)));
  const put = (x: number, y: number, c: RGB, a = 255) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const at = (y * W + x) * 4;
    data[at] = c[0]; data[at + 1] = c[1]; data[at + 2] = c[2]; data[at + 3] = a;
  };

  for (let i = 0; i < shown; i++) {
    const from = Math.round(i * step), to = Math.max(from, Math.round((i + 1) * step) - 1);
    const line = sketch && (i % every === every - 1 || i === shown - 1);
    for (const [part, [color, ...loops]] of model.layers[i].entries()) {
      const ink = inks[model.colors[color]] ?? inks.paper;
      const wash = blend(ink[1], ink[0], 0.55), pencil = blend(ink[2], ink[3], 0.62), hatch = blend(ink[2], ink[3], 0.22);
      const rows = new Map<number, number[]>(), openings = new Map<number, number[]>();
      const path: number[] = [], tones: number[] = [];
      for (const [which, loop] of loops.entries()) {
        const turned = model.turns?.[i][part][which] ?? 1, hole = Math.abs(turned) === 2, way = (hole ? -1 : 1) * Math.sign(turned);
        const n = loop.length / 2, xs = new Float32Array(n), ys = new Float32Array(n);
        for (let p = 0; p < n; p++) {
          const x = loop[p * 2] * model.q, y = -loop[p * 2 + 1] * model.q;
          xs[p] = cx + (x * cos - y * sin) * scale;
          ys[p] = cy + (x * sin + y * cos) * FLAT * scale;
        }
        for (let a = n - 1, b = 0; b < n; a = b++) {
          /* Light comes from the front left, so each wall's direction sets its shade. */
          const dx = xs[b] - xs[a], dy = (ys[b] - ys[a]) / FLAT, length = Math.hypot(dx, dy) || 1;
          const tone = 0.5 - 0.5 * way * ((dy / length) * -0.9 + (-dx / length) * 0.44) + (hole ? (sketch ? 0.24 : 0.62) : 0);
          trace(Math.round(xs[a]), Math.round(ys[a]), Math.round(xs[b]), Math.round(ys[b]), path);
          while (tones.length < path.length / 2) tones.push(tone);
          let x0 = xs[a], y0 = ys[a], x1 = xs[b], y1 = ys[b];
          if (y0 > y1) [x0, y0, x1, y1] = [x1, y1, x0, y0];
          for (let y = Math.ceil(y0); y < y1; y++) {
            const x = x0 + ((y - y0) / (y1 - y0)) * (x1 - x0), row = rows.get(y);
            if (row) row.push(x); else rows.set(y, [x]);
            if (hole && !sketch && i === shown - 1) openings.set(y, [...(openings.get(y) ?? []), x]);
          }
        }
      }
      for (const row of rows.values()) row.sort((a, b) => a - b);

      /* Pencil shadow on the paper, or a flat pixel one. */
      if (i === 0) {
        const drop = Math.max(1, Math.round((sketch ? 9 : page.half * 0.07) / block));
        for (const [y, row] of rows) for (let r = 0; r + 1 < row.length; r += 2)
          for (let x = Math.round(row[r]) + drop; x <= Math.round(row[r + 1]) + drop * 2.4; x++) {
            if (!sketch) put(x, y + drop, inks.paper[2], SHADOW);
            else if ((x + (y + drop) * 2) % 7 < 2 && grain(x, y) > 0.2) put(x, y + drop, inks.paper[3], 120);
          }
      }
      /* The wall: only its outline can show as the shape rises. */
      for (let lift = from; lift <= to; lift++) for (let at = 0; at < path.length; at += 2) {
        const x = path[at], y = path[at + 1] - lift, tone = tones[at / 2];
        if (!sketch) { put(x, y, tone > 0.6 ? ink[2] : tone < 0.16 ? ink[0] : ink[1]); continue; }
        const stroke = (((x + y) % 7) + 7) % 7, cross = (((x - y) % 7) + 7) % 7;
        const dark = (tone > 0.46 && stroke < (tone > 0.74 ? 2 : 1)) || (tone > 0.86 && cross < 1);
        put(x, y, dark && grain(x, y) > 0.14 ? hatch : wash);
      }
      for (const [y, row] of rows) for (let r = 0; r + 1 < row.length; r += 2) {
        const end = Math.round(row[r + 1]);
        for (let x = Math.round(row[r]); x <= end; x++) put(x, y - to, ink[0]);
      }
      /* In pixel art, whatever shows through the top opening is one dark shape. */
      for (const [y, row] of openings) {
        row.sort((a, b) => a - b);
        for (let r = 0; r + 1 < row.length; r += 2) for (let x = Math.ceil(row[r]); x < row[r + 1]; x++) put(x, y - to, ink[2]);
      }
      if (line) for (let at = 0; at < path.length; at += 2) {
        const x = path[at], y = path[at + 1] - to;
        if (grain(x, y) > 0.07) put(x, y, pencil);
      }
    }
  }

  if (!sketch) return;
  /* A firm outer line, heavier on the shaded side. */
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && data[(y * W + x) * 4 + 3] === 255;
  outline(image, (x, y) => solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1) || solid(x - 2, y) || solid(x, y - 2), solid);
}

function outline(image: ImageData, near: (x: number, y: number) => boolean, solid: (x: number, y: number) => boolean) {
  const { width: W, height: H, data } = image, rim: number[] = [], edge = inks.paper[3];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!solid(x, y) && near(x, y)) rim.push((y * W + x) * 4);
  for (const at of rim) { data[at] = edge[0]; data[at + 1] = edge[1]; data[at + 2] = edge[2]; data[at + 3] = 255; }
}

/* Pixel art: paint it four times larger, then let each square take its most common color. */
const DETAIL = 4;
export function drawPixels(image: ImageData, model: Layers, view: View, box: Box, block: number) {
  const { width: W, height: H, data } = image;
  const big = new ImageData(W * DETAIL, H * DETAIL);
  drawPrint(big, model, view, box, block / DETAIL, "pixel");
  const from = new Uint32Array(big.data.buffer), into = new Uint32Array(data.buffer);
  const shade = inks.paper[2], shadow = new Uint32Array(new Uint8ClampedArray([...shade, SHADOW]).buffer)[0];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const votes = new Map<number, number>();
    for (let v = 0; v < DETAIL; v++) for (let u = 0; u < DETAIL; u++) {
      const color = from[(y * DETAIL + v) * W * DETAIL + x * DETAIL + u];
      votes.set(color, (votes.get(color) ?? 0) + 1);
    }
    let best = 0, most = 0, empty = 0;
    for (const [color, count] of votes) { if (!color) empty = count; else if (count > most) { most = count; best = color; } }
    into[y * W + x] = empty > (DETAIL * DETAIL) / 2 ? 0 : best;
  }
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && into[y * W + x] !== 0 && into[y * W + x] !== shadow;
  outline(image, (x, y) => solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1), solid);
}
