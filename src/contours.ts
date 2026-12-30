/* Draws a print from its real slices, one screen pixel block at a time.
   tilt 0 is the map seen from above, tilt 1 is the object standing up. */
export type Layers = { q: number; h: number; size: [number, number, number]; colors: string[]; layers: Array<Array<[number, ...number[][]]>> };
export type View = { tilt: number; yaw: number; grow: number };

type RGB = [number, number, number];
const hex = (value: string): RGB => [1, 3, 5].map((at) => parseInt(value.slice(at, at + 2), 16)) as RGB;
/* top, lit side, shaded side, contour line */
const inks: Record<string, RGB[]> = {
  paper: ["#ffffff", "#f1f3ee", "#b3bcb5", "#27302c"].map(hex),
  ink: ["#59625e", "#3b4340", "#1c2220", "#0b0f0d"].map(hex),
  sun: ["#ffd84d", "#f8c52b", "#d89a0c", "#6b4700"].map(hex),
  red: ["#ff8b6d", "#f4694a", "#c8432a", "#66180b"].map(hex),
  clay: ["#ef9a6c", "#dd7a48", "#b2552b", "#5c260c"].map(hex),
  leaf: ["#8fd19c", "#5fb577", "#2f8354", "#0e3d25"].map(hex),
  water: ["#9cc7ff", "#6aa5f7", "#3a72cf", "#10316d"].map(hex),
};
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

const cache = new Map<string, Promise<Layers>>();
export function loadLayers(id: string): Promise<Layers> {
  let job = cache.get(id);
  if (!job) {
    job = fetch(`/layers/${id}.json`).then((response) => {
      if (!response.ok) throw new Error("No layers for this print");
      return response.json() as Promise<Layers>;
    });
    job.catch(() => cache.delete(id));
    cache.set(id, job);
  }
  return job;
}

export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
export const easeOut = (t: number) => 1 - (1 - t) ** 4;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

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

export function drawLayers(image: ImageData, model: Layers, view: View) {
  const { width: W, height: H, data } = image;
  data.fill(0);
  const pitch = mix(Math.PI / 2, 0.5, view.tilt);
  const flat = Math.sin(pitch), up = Math.cos(pitch);
  const [sx, sy, sz] = model.size;
  const cos = Math.cos(view.yaw), sin = Math.sin(view.yaw);
  const wide = Math.max(sx, sy, Math.hypot(sx, sy) * 0.9);
  const tall = wide * flat + sz * up;
  const long = Math.min(sx, sy) / Math.max(sx, sy) < 0.7;
  const scale = Math.min((W * 0.9) / wide, (H * mix(0.86, long ? 1.02 : 0.9, view.tilt)) / tall);
  const cx = W / 2, cy = H / 2 + (sz * up * scale) / 2;
  const half = (wide * scale) / 2;
  const count = model.layers.length;
  const step = (sz / count) * up * scale;
  const stride = Math.max(1, Math.ceil((view.tilt < 0.5 ? 2 : 4.4) / Math.max(step, 0.01)));
  const lineEvery = view.tilt < 0.25 ? Math.max(1, Math.round(count / 16)) : Math.min(stride, Math.ceil(count / 8));
  const shown = Math.min(count, Math.ceil(view.grow * count));
  const put = (x: number, y: number, c: RGB, a = 255) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const at = (y * W + x) * 4;
    data[at] = c[0]; data[at + 1] = c[1]; data[at + 2] = c[2]; data[at + 3] = a;
  };

  for (let i = 0; i < shown; i++) {
    const from = Math.round(i * step), to = Math.max(from, Math.round((i + 1) * step) - 1);
    const line = i % lineEvery === lineEvery - 1 || i === shown - 1;
    const band = i / count;
    for (const [color, ...loops] of model.layers[i]) {
      const ink = inks[model.colors[color]] ?? inks.paper;
      const rows = new Map<number, number[]>();
      const shapes: Int32Array[] = [];
      for (const loop of loops) {
        const n = loop.length / 2, xs = new Float32Array(n), ys = new Float32Array(n), shape = new Int32Array(loop.length);
        for (let p = 0; p < n; p++) {
          const x = loop[p * 2] * model.q, y = -loop[p * 2 + 1] * model.q;
          xs[p] = cx + (x * cos - y * sin) * scale;
          ys[p] = cy + (x * sin + y * cos) * flat * scale;
          shape[p * 2] = Math.round(xs[p]); shape[p * 2 + 1] = Math.round(ys[p]);
        }
        shapes.push(shape);
        for (let a = n - 1, b = 0; b < n; a = b++) {
          let x0 = xs[a], y0 = ys[a], x1 = xs[b], y1 = ys[b];
          if (y0 > y1) [x0, y0, x1, y1] = [x1, y1, x0, y0];
          for (let y = Math.ceil(y0); y < y1; y++) {
            const x = x0 + ((y - y0) / (y1 - y0)) * (x1 - x0);
            const row = rows.get(y);
            if (row) row.push(x); else rows.set(y, [x]);
          }
        }
      }
      const fills = [...rows].map(([y, row]) => [y, row.sort((a, b) => a - b)] as const);
      if (i === 0 && view.tilt > 0.05) {
        const drop = Math.round(H * 0.022 * view.tilt);
        for (const [y, row] of fills) for (let r = 0; r + 1 < row.length; r += 2)
          for (let x = Math.round(row[r]) + drop; x <= Math.round(row[r + 1]) + drop * 2; x++)
            if (((x + y + drop) & 1) === 0) put(x, y + drop, inks.paper[3], 110);
      }
      const path: number[] = [];
      for (const shape of shapes) for (let a = shape.length - 2, b = 0; b < shape.length; a = b, b += 2) trace(shape[a], shape[a + 1], shape[b], shape[b + 1], path);
      for (let lift = from; lift <= to; lift++) {
        const top = lift === to;
        /* Thin walls can fall between pixel rows, so draw their outline too. */
        for (let at = 0; at < path.length; at += 2) {
          const x = path[at], y = path[at + 1] - lift;
          put(x, y, ink[0.52 + ((x - cx) / half) * 0.62 - band * 0.12 > bayer[(x & 3) + (y & 3) * 4] ? 2 : 1]);
        }
        for (const [y, row] of fills) for (let r = 0; r + 1 < row.length; r += 2) {
          const end = Math.round(row[r + 1]);
          for (let x = Math.round(row[r]); x <= end; x++) {
            const sy2 = y - lift, shade = bayer[(x & 3) + (sy2 & 3) * 4];
            const tone = top ? (1 - view.tilt) * (0.75 - band) : 0.52 + ((x - cx) / half) * 0.62 - band * 0.12;
            put(x, sy2, top ? ink[tone > shade ? 2 : 0] : ink[tone > shade ? 2 : 1]);
          }
        }
      }
      if (line) for (let at = 0; at < path.length; at += 2) put(path[at], path[at + 1] - to, ink[3]);
    }
  }

  /* A dark edge around the outside, so pale prints read against the paper. */
  const edge = inks.paper[3];
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && data[(y * W + x) * 4 + 3] === 255;
  const rim: number[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) rim.push(x, y);
  for (let at = 0; at < rim.length; at += 2) put(rim[at], rim[at + 1], edge);
}

/* A slow landscape of contour lines, flat where the words are. */
export function drawTerrain(image: ImageData, time: number, options: { line: RGB; strong: RGB; calm?: (x: number, y: number) => number; hill?: { x: number; y: number; power: number } }) {
  const { width: W, height: H, data } = image;
  const levels = new Int16Array(W * H);
  const { hill, calm } = options;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / 62, v = y / 62;
    const bendX = u + 0.7 * Math.sin(v * 1.25 + time * 0.05), bendY = v + 0.6 * Math.sin(u * 1.1 - time * 0.04);
    let height = Math.sin(bendX * 1.3) * Math.cos(bendY * 1.5 + time * 0.03) + 0.45 * Math.sin(bendX * 2.3 + bendY * 1.7 + 1.3) + 0.2 * Math.cos(bendY * 4.1 - bendX * 1.9);
    if (calm) height *= calm(x, y);
    if (hill && hill.power > 0.01) height += hill.power * 1.1 * Math.exp(-((x - hill.x) ** 2 + (y - hill.y) ** 2) / 620);
    levels[y * W + x] = Math.floor(height * 5.2 + 0.5);
  }
  data.fill(0);
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const here = levels[y * W + x], right = levels[y * W + x + 1], down = levels[(y + 1) * W + x];
    if (here === right && here === down) continue;
    const c = Math.max(here, right, down) % 5 === 0 ? options.strong : options.line;
    const at = (y * W + x) * 4;
    data[at] = c[0]; data[at + 1] = c[1]; data[at + 2] = c[2]; data[at + 3] = 255;
  }
}
