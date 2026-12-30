/* Draws a print on a printer's build plate, true to scale. Blocks fall from above and form it. One WebGL picture is shared by every drawing on the page. */
import { BackSide, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, Shape, SRGBColorSpace, Vector3, WebGLRenderer, type Material } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

type Block = { color: keyof typeof plastics; lo: number[]; step: number; p: string; n: string; i: string; skin: number };
type Build = { size: [width: number, height: number, depth: number]; parts: Block[] };
/** `zoom` 1 keeps the whole plate in view. Smaller comes closer and lets its corners run off the picture. */
export type Shot = { bed: number; zoom: number };

const plastics = { paper: "#f6efe0", ink: "#23211f", sun: "#f7b21c", red: "#e23a22", clay: "#d4572f", leaf: "#1f7350", water: "#2748cf" };
const FACING: Record<string, number> = { "pocket-scooter": -0.72, "geometric-planter": 0.3, "token-trays": 0.42 };
const FALL = 0.72, SPREAD = 1.9, LAND = 0.74;

let gl: WebGLRenderer | null | undefined, wide = 0, high = 0;
function renderer() {
  if (gl !== undefined) return gl;
  try {
    gl = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    gl.setPixelRatio(1); gl.toneMapping = NeutralToneMapping;
    gl.shadowMap.enabled = true; gl.shadowMap.type = PCFSoftShadowMap; gl.setClearColor(0, 0);
  } catch { gl = null; }
  return gl;
}
let room: ReturnType<PMREMGenerator["fromScene"]> | undefined;

const bytes = (text: string) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0)).buffer;

const builds = new Map<string, Promise<Build>>();
export function loadBuild(id: string) {
  let build = builds.get(id);
  if (!build) {
    build = fetch(`/parts/${id}.json`).then((answer) => { if (!answer.ok) throw new Error("No blocks for this print"); return answer.json() as Promise<Build>; });
    build.catch(() => builds.delete(id));
    builds.set(id, build);
  }
  return build;
}

/** Falls faster and faster, lands, and settles with one tiny hop. */
const drop = (t: number) => t >= 1 ? 0 : t < LAND ? 1 - (t / LAND) ** 2 : 0.006 * Math.sin(((t - LAND) / (1 - LAND)) * Math.PI);
/** A steady shuffle, the same on every visit. */
const chance = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/** The thin sheet itself, with the grip tab at the front. */
function sheet(side: number, thick: number) {
  const h = side / 2, round = side * 0.03, tab = side * 0.16, out = side * 0.045, shape = new Shape();
  shape.moveTo(-h + round, -h);
  shape.lineTo(-tab - out, -h); shape.bezierCurveTo(-tab, -h, -tab, -h - out, -tab + out, -h - out); shape.lineTo(tab - out, -h - out); shape.bezierCurveTo(tab, -h - out, tab, -h, tab + out, -h);
  shape.lineTo(h - round, -h); shape.quadraticCurveTo(h, -h, h, -h + round); shape.lineTo(h, h - round); shape.quadraticCurveTo(h, h, h - round, h);
  shape.lineTo(-h + round, h); shape.quadraticCurveTo(-h, h, -h, h - round); shape.lineTo(-h, -h + round); shape.quadraticCurveTo(-h, -h, -h + round, -h);
  const bevel = thick * 0.2, solid = new ExtrudeGeometry(shape, { depth: thick - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 10 });
  solid.rotateX(-Math.PI / 2); solid.translate(0, -thick + bevel, 0);
  return solid;
}

/** The printed face: fine-grained like a textured plate, with a fine border, centimeter ticks and its size. */
const faces = new Map<number, HTMLCanvasElement>();
function face(bed: number) {
  let canvas = faces.get(bed);
  if (canvas) return canvas;
  const S = 1024, mm = S / bed; canvas = document.createElement("canvas"); canvas.width = canvas.height = S;
  const pen = canvas.getContext("2d")!; pen.fillStyle = "#666a6f"; pen.fillRect(0, 0, S, S);
  const grain = pen.getImageData(0, 0, S, S);
  for (let at = 0, n = 1; at < grain.data.length; at += 4) { n = (n * 16807) % 2147483647; const speck = ((n / 2147483647) - 0.5) * 22; for (let c = 0; c < 3; c++) grain.data[at + c] += speck; }
  pen.putImageData(grain, 0, 0);
  pen.strokeStyle = pen.fillStyle = "rgba(245,246,247,.72)"; pen.lineWidth = 2;
  const edge = 5 * mm; pen.strokeRect(edge, edge, S - edge * 2, S - edge * 2);
  pen.beginPath();
  for (let at = 10; at < bed - 5; at += 10) { const long = (at % 50 ? 2 : 4) * mm; pen.moveTo(at * mm, S - edge); pen.lineTo(at * mm, S - edge - long); pen.moveTo(edge, S - at * mm); pen.lineTo(edge + long, S - at * mm); }
  pen.stroke();
  pen.font = `600 ${6.5 * mm}px "Instrument Sans Variable", sans-serif`; pen.textAlign = "right"; pen.fillText(`${bed} × ${bed} mm`, S - edge - 4 * mm, S - edge - 5 * mm);
  faces.set(bed, canvas);
  return canvas;
}

type Falling = { solid: Group; ghost: Group; start: number; from: number; turn: number; x: number; z: number };

export class Stage {
  /** Seconds until the last block is down. */
  readonly length: number;
  readonly rest: number;
  private scene = new Scene();
  private camera = new PerspectiveCamera(22, 1, 1, 8000);
  private table = new Group();
  private falling: Falling[] = [];
  private tall: number;
  private round: number;
  private trash: Array<{ dispose: () => void }> = [];

  constructor(id: string, build: Build, private shot: Shot) {
    const [w, h, d] = build.size, bed = shot.bed, thick = 3, unit = Math.max(w, h, d);
    this.rest = FACING[id] ?? 0.35; this.tall = h; this.round = Math.hypot(w, d) / 2;
    const keep = <T extends { dispose: () => void }>(item: T) => { this.trash.push(item); return item; };
    const add = (shape: BufferGeometry, material: Material, to: Group) => { const mesh = new Mesh(shape, material); mesh.castShadow = mesh.receiveShadow = true; to.add(mesh); return mesh; };

    add(keep(sheet(bed, thick)), keep(new MeshStandardMaterial({ color: "#4b4f54", roughness: 0.5 })), this.table);
    const print = keep(new CanvasTexture(face(bed))); print.colorSpace = SRGBColorSpace; print.anisotropy = 8;
    const top = add(keep(new PlaneGeometry(bed - 1, bed - 1)), keep(new MeshStandardMaterial({ map: print, roughness: 0.68 })), this.table);
    top.rotation.x = -Math.PI / 2; top.position.y = 0.05; top.castShadow = false;

    /* What hasn't landed yet shows as a pencil drawing: paper inside, one thin line around it. */
    const page = keep(new MeshBasicMaterial({ color: "#fdfbf5", toneMapped: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 30 }));
    const pencil = keep(new MeshBasicMaterial({ color: "#7f8b93", toneMapped: false, side: BackSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 60 }));
    const paints = new Map<string, MeshStandardMaterial>(), all = build.parts.length;
    build.parts.forEach((block, n) => {
      let paint = paints.get(block.color);
      if (!paint) paints.set(block.color, paint = keep(new MeshStandardMaterial({ color: plastics[block.color], roughness: 0.42 })));
      const whole = new Uint16Array(bytes(block.p)), place = new Float32Array(whole.length), index = new BufferAttribute(new Uint16Array(bytes(block.i)), 1), out = new Int8Array(bytes(block.n));
      for (let at = 0; at < whole.length; at++) place[at] = whole[at] * block.step + block.lo[at % 3];
      const shape = keep(new BufferGeometry());
      shape.setAttribute("position", new BufferAttribute(place, 3)); shape.setAttribute("normal", new BufferAttribute(out, 3, true)); shape.setIndex(index);
      const puffed = place.map((value, at) => value + (out[at] / 120) * unit * 0.0045), line = keep(new BufferGeometry());
      line.setAttribute("position", new BufferAttribute(puffed, 3)); line.setIndex(index); line.setDrawRange(0, block.skin);
      const solid = new Group(), ghost = new Group(), middle = shape.boundingBox ?? (shape.computeBoundingBox(), shape.boundingBox!);
      add(shape, paint, solid); ghost.add(new Mesh(shape, page), new Mesh(line, pencil)); this.table.add(solid, ghost);
      const { x, z } = middle.getCenter(new Vector3());
      this.falling.push({ solid, ghost, x, z, start: (n / Math.max(1, all - 1)) * SPREAD * 0.88 + chance(n) * SPREAD * 0.12, from: unit * 1.7 + h + chance(n + 50) * unit * 0.5, turn: (Math.floor(chance(n + 90) * 3) - 1) * (Math.PI / 2) });
    });
    this.length = SPREAD + FALL;
    this.scene.add(this.table);

    const far = Math.max(bed * 0.7, h), sun = new DirectionalLight("#fff4e2", 2.7);
    sun.position.set(-far * 1.5, far * 2.9, far * 1.5); sun.target.position.set(0, h * 0.3, 0);
    sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = far * 0.004;
    Object.assign(sun.shadow.camera, { left: -far * 1.45, right: far * 1.45, top: far * 1.45, bottom: -far * 1.45, near: far * 0.4, far: far * 7 });
    this.scene.add(sun, sun.target, new HemisphereLight("#ffffff", "#c9b8a0", 0.22)); this.trash.push(sun.shadow);
    const floor = new Mesh(keep(new PlaneGeometry(far * 9, far * 9)), keep(new ShadowMaterial({ opacity: 0.2 })));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -thick * 2; floor.receiveShadow = true; this.scene.add(floor);
  }

  /** Paint the build after `time` seconds, turned by `yaw`, into a flat canvas. */
  draw(canvas: HTMLCanvasElement, time: number, yaw: number) {
    const paint = renderer(), flat = canvas.getContext("2d"), W = canvas.width, H = canvas.height;
    if (!paint || !flat || !W || !H) return false;
    if (W > wide || H > high) { wide = Math.max(W, wide); high = Math.max(H, high); paint.setSize(wide, high, false); }
    room ??= new PMREMGenerator(paint).fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = room.texture; this.scene.environmentIntensity = 0.36;

    this.table.rotation.y = yaw;
    for (const { solid, ghost, start, from, turn, x, z } of this.falling) {
      const t = (time - start) / FALL;
      solid.visible = t > 0; ghost.visible = t < LAND;
      /* It comes down turned a quarter, and squares up before it lands. */
      const spin = t < 0.6 ? turn * (1 - Math.max(0, t) / 0.6) ** 2 : 0, c = Math.cos(spin), s = Math.sin(spin);
      solid.rotation.y = spin; solid.position.set(x - (x * c + z * s), t > 0 ? from * drop(t) : from, z - (z * c - x * s));
    }

    const { bed, zoom } = this.shot, tilt = 0.46, camera = this.camera, half = Math.tan((camera.fov * Math.PI) / 360), aspect = W / H;
    const reach = Math.max(bed * 0.735 * zoom, this.round * 1.12);
    const away = Math.max(reach / (half * aspect), ((this.tall * Math.cos(tilt) + reach * 2 * Math.sin(tilt)) * 0.54) / half) + reach * 0.7, look = this.tall * 0.46;
    camera.aspect = aspect; camera.position.set(0, look + Math.sin(tilt) * away, Math.cos(tilt) * away); camera.near = away * 0.1; camera.far = away * 4; camera.lookAt(0, look, 0); camera.updateProjectionMatrix();

    paint.setViewport(0, high - H, W, H); paint.setScissor(0, high - H, W, H); paint.setScissorTest(true);
    paint.clear(); paint.render(this.scene, camera);
    flat.clearRect(0, 0, W, H); flat.drawImage(paint.domElement, 0, 0, W, H, 0, 0, W, H);
    return true;
  }

  dispose() { this.trash.forEach((item) => item.dispose()); }
}
