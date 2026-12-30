/* Draws the prints as solid pieces that drop onto a print plate. One WebGL picture is shared by every drawing on the page. */
import { BackSide, BoxGeometry, CylinderGeometry, InstancedMesh, MeshBasicMaterial, Matrix4, NeutralToneMapping, BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, HemisphereLight, Mesh, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, Plane, PMREMGenerator, Scene, ShadowMaterial, Shape, PlaneGeometry, Vector3, WebGLRenderer } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeVertices, toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Packed = { lo: number[]; step: number; p: string; i: string };
type Part = Packed & { color: keyof typeof plastics; from?: number[]; cuts?: Array<Packed & { at: number }> };
type Build = { size: [width: number, height: number, depth: number]; parts: Part[] };

const plastics = { paper: "#f6efe0", ink: "#23211f", sun: "#f7b21c", red: "#e23a22", clay: "#d4572f", leaf: "#1f7350", water: "#2748cf" };
const FACING: Record<string, number> = { "pocket-scooter": -0.72, "geometric-planter": 0.3, "token-trays": 0.42 };
const FALL = 0.7, GAP = 0.24, HIT = 0.68, CRUMBS = 7;

let gl: WebGLRenderer | null | undefined, wide = 0, high = 0;
function renderer() {
  if (gl !== undefined) return gl;
  try {
    gl = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    gl.setPixelRatio(1); gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1;
    gl.shadowMap.enabled = true; gl.shadowMap.type = PCFSoftShadowMap; gl.localClippingEnabled = true; gl.setClearColor(0, 0);
  } catch { gl = null; }
  return gl;
}
let room: ReturnType<PMREMGenerator["fromScene"]> | undefined;

const bytes = (text: string) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0)).buffer;
function unpack({ lo, step, p, i }: Packed) {
  const whole = new Uint16Array(bytes(p)), place = new Float32Array(whole.length);
  for (let at = 0; at < whole.length; at++) place[at] = whole[at] * step + lo[at % 3];
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(place, 3));
  shape.setIndex(new BufferAttribute(whole.length / 3 < 65536 ? new Uint16Array(bytes(i)) : new Uint32Array(bytes(i)), 1));
  return shape;
}

const builds = new Map<string, Promise<Build>>();
export function loadBuild(id: string) {
  let build = builds.get(id);
  if (!build) {
    build = fetch(`/parts/${id}.json`).then((answer) => { if (!answer.ok) throw new Error("No pieces for this print"); return answer.json() as Promise<Build>; });
    build.catch(() => builds.delete(id));
    builds.set(id, build);
  }
  return build;
}

/** Falls faster and faster, lands, then gives one small hop. */
const drop = (t: number) => t <= 0 ? 1 : t >= 1 ? 0 : t < HIT ? 1 - (t / HIT) ** 2 : 0.006 * Math.sin(((t - HIT) / (1 - HIT)) * Math.PI);
/** Quarter turn on the way down, done before it lands. */
const twist = (t: number) => t >= 0.5 ? 0 : (1 - Math.max(0, t) / 0.5) ** 3 * (Math.PI / 2);
/** Pushes in from the side and stops. */
const push = (t: number) => t <= 0 ? 1 : t >= 1 ? 0 : (1 - t) ** 3;

function slab(side: number, thick: number, round: number) {
  const h = side / 2, shape = new Shape(), tab = side * 0.17, out = side * 0.055;
  shape.moveTo(-h + round, -h);
  /* The little grip at the front, like a real print plate. */
  shape.lineTo(-tab - out, -h); shape.bezierCurveTo(-tab, -h, -tab, -h - out, -tab + out, -h - out); shape.lineTo(tab - out, -h - out); shape.bezierCurveTo(tab, -h - out, tab, -h, tab + out, -h);
  shape.lineTo(h - round, -h); shape.quadraticCurveTo(h, -h, h, -h + round); shape.lineTo(h, h - round); shape.quadraticCurveTo(h, h, h - round, h);
  shape.lineTo(-h + round, h); shape.quadraticCurveTo(-h, h, -h, h - round); shape.lineTo(-h, -h + round); shape.quadraticCurveTo(-h, -h, -h + round, -h);
  const bevel = thick * 0.22;
  const solid = new ExtrudeGeometry(shape, { depth: thick - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 });
  solid.rotateX(-Math.PI / 2); solid.translate(0, -thick + bevel, 0);
  return solid;
}

export class Stage {
  /** Seconds until the last piece is down. */
  readonly length: number;
  readonly rest: number;
  private scene = new Scene();
  private camera = new PerspectiveCamera(22, 1, 1, 5000);
  private table = new Group();
  private moves: Array<{ group: Group; start: number; from: Vector3; side: boolean; middle: Vector3; ghost: Group; tint: Color; foot: number; wide: number; planes: Array<{ plane: Plane; at: number; up: boolean }> }> = [];
  private crumbs: InstancedMesh;
  private unit: number;
  private reach: number;
  private tall: number;
  private trash: Array<{ dispose: () => void }> = [];

  constructor(id: string, build: Build, plateColor: string) {
    const [w, h, d] = build.size, side = Math.max(w, d) * 1.1 + 12, thick = side * 0.034, unit = Math.max(w, h, d);
    this.rest = FACING[id] ?? 0.35;
    this.reach = side * 0.69; this.tall = h; this.unit = unit;
    const paint = (color: string, more = {}) => { const material = new MeshStandardMaterial({ color: new Color(color), roughness: 0.42, ...more }); this.trash.push(material); return material; };
    const add = (shape: BufferGeometry, material: MeshStandardMaterial, to: Group) => { const mesh = new Mesh(shape, material); mesh.castShadow = mesh.receiveShadow = true; to.add(mesh); this.trash.push(shape); return mesh; };

    const plateMaterial = paint(plateColor, { roughness: 0.6 }), base = add(slab(side, thick, side * 0.05), plateMaterial, this.table); base.position.y = -thick * 0.4;

    /* Round studs. The print stands on top of them. */
    const across = 9, step = side / across, stud = new CylinderGeometry(step * 0.29, step * 0.31, thick * 0.42, 20), studs = new InstancedMesh(stud, plateMaterial, across * across), spot = new Matrix4();
    for (let n = 0; n < across * across; n++) studs.setMatrixAt(n, spot.makeTranslation(((n % across) - (across - 1) / 2) * step, -thick * 0.21, (Math.floor(n / across) - (across - 1) / 2) * step));
    studs.castShadow = studs.receiveShadow = true; this.table.add(studs); this.trash.push(stud, studs);

    /* What isn't built yet shows as a pencil drawing: paper inside, one thin line around it. */
    const page = { color: new Color("#fdfbf5"), toneMapped: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 30 }, pencil = { color: new Color("#7f8b93"), toneMapped: false, side: BackSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 60 };
    let at = 0, down = 0;
    for (const part of build.parts) {
      const raw = unpack(part), solid = toCreasedNormals(raw, 0.62), color = plastics[part.color];
      const cuts = part.cuts ?? [];
      raw.computeVertexNormals(); raw.computeBoundingBox();
      const line = raw.clone(), place = line.getAttribute("position"), out = line.getAttribute("normal"), bounds = raw.boundingBox!;
      for (let n = 0; n < place.count; n++) place.setXYZ(n, place.getX(n) + out.getX(n) * unit * 0.0045, place.getY(n) + out.getY(n) * unit * 0.0045, place.getZ(n) + out.getZ(n) * unit * 0.0045);
      this.trash.push(raw, line);
      for (let block = 0; block <= cuts.length; block++) {
        const group = new Group(), planes: Array<{ plane: Plane; at: number; up: boolean }> = [];
        if (block > 0) planes.push({ plane: new Plane(new Vector3(0, 1, 0)), at: cuts[block - 1].at, up: true });
        if (block < cuts.length) planes.push({ plane: new Plane(new Vector3(0, -1, 0)), at: cuts[block].at, up: false });
        add(solid, paint(color, cuts.length ? { clippingPlanes: planes.map((item) => item.plane), clipShadows: true, side: DoubleSide } : {}), group);
        if (block < cuts.length) { const lid = unpack(cuts[block]); lid.computeVertexNormals(); add(mergeVertices(lid), paint(color, { side: DoubleSide }), group); }
        const still: Plane[] = [];
        if (block > 0) still.push(new Plane(new Vector3(0, 1, 0), -cuts[block - 1].at));
        if (block < cuts.length) still.push(new Plane(new Vector3(0, -1, 0), cuts[block].at));
        const ghost = new Group(), fill = new MeshBasicMaterial({ ...page, clippingPlanes: still }), edge = new MeshBasicMaterial({ ...pencil, clippingPlanes: still });
        ghost.add(new Mesh(raw, fill), new Mesh(line, edge)); this.table.add(ghost); this.trash.push(fill, edge);
        const middle = bounds.getCenter(new Vector3()), foot = block > 0 ? cuts[block - 1].at : bounds.min.y, wideness = Math.max(bounds.max.x - bounds.min.x, bounds.max.z - bounds.min.z) / 2;
        const from = part.from ? new Vector3(...part.from).multiplyScalar(unit * 0.42) : new Vector3(0, unit * 1.5 + h, 0);
        /* A piece that clicks in from the side waits for the one it clicks onto. */
        if (part.from) at = Math.max(at, down); else down = at + FALL * 0.75;
        this.moves.push({ group, start: at, from, side: Boolean(part.from), planes, middle, ghost, tint: new Color(color), foot, wide: wideness });
        at += part.from ? GAP * 0.55 : GAP;
        this.table.add(group);
      }
    }
    this.length = at + FALL;
    const crumb = new BoxGeometry(1, 1, 1), crumbs = paint("#ffffff");
    this.crumbs = new InstancedMesh(crumb, crumbs, this.moves.length * CRUMBS); this.crumbs.frustumCulled = false; this.crumbs.castShadow = true;
    this.moves.forEach(({ tint }, n) => { for (let c = 0; c < CRUMBS; c++) this.crumbs.setColorAt(n * CRUMBS + c, tint); });
    this.table.add(this.crumbs); this.trash.push(crumb, this.crumbs);
    this.scene.add(this.table);

    const sun = new DirectionalLight("#fff4e2", 2.7), far = Math.max(this.reach, h);
    sun.position.set(-far * 1.5, far * 2.9, far * 1.5); sun.target.position.set(0, h * 0.3, 0);
    sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = far * 0.004;
    Object.assign(sun.shadow.camera, { left: -far * 1.45, right: far * 1.45, top: far * 1.45, bottom: -far * 1.45, near: far * 0.4, far: far * 7 });
    this.scene.add(sun, sun.target, new HemisphereLight("#ffffff", "#c9b8a0", 0.22));
    const floor = new Mesh(new PlaneGeometry(far * 9, far * 9), new ShadowMaterial({ opacity: 0.24 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -thick * 2; floor.receiveShadow = true; this.scene.add(floor);
    this.trash.push(floor.geometry, floor.material as ShadowMaterial, sun.shadow);
  }

  /** Paint the build after `time` seconds, turned by `yaw`, into a flat canvas. */
  draw(canvas: HTMLCanvasElement, time: number, yaw: number) {
    const paint = renderer(), flat = canvas.getContext("2d"), W = canvas.width, H = canvas.height;
    if (!paint || !flat || !W || !H) return false;
    if (W > wide || H > high) { wide = Math.max(W, wide); high = Math.max(H, high); paint.setSize(wide, high, false); }
    room ??= new PMREMGenerator(paint).fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = room.texture; this.scene.environmentIntensity = 0.36;

    this.table.rotation.y = yaw;
    let dip = 0; const spot = new Matrix4();
    for (const [n, { group, start, from, side, planes, middle, ghost, foot, wide: reach }] of this.moves.entries()) {
      const t = (time - start) / FALL, left = side ? push(t) : drop(t);
      group.visible = t > 0;
      group.position.copy(from).multiplyScalar(left);
      ghost.visible = t < HIT;
      if (!side) {
        const turn = twist(t), c = Math.cos(turn), s = Math.sin(turn);
        group.rotation.y = turn;
        group.position.x += middle.x - (middle.x * c + middle.z * s); group.position.z += middle.z - (middle.z * c - middle.x * s);
      }
      /* Landing: the plate gives a little and a few tiny blocks hop out. */
      const since = (t - HIT) * FALL, live = !side && since > 0 && since < 0.42;
      if (live) dip = Math.max(dip, Math.sin(Math.min(1, since / 0.16) * Math.PI));
      for (let k = 0; k < CRUMBS; k++) {
        const size = live ? this.unit * 0.026 * (1 - since / 0.42) : 0, angle = k * 2.4 + n, far = reach * 0.8 + this.unit * 0.55 * since * (1 + (k % 3) * 0.35);
        spot.makeRotationY(angle * 2 + since * 6).scale(new Vector3(size, size, size)).setPosition(middle.x + Math.cos(angle) * far, foot + size / 2 + this.unit * (0.55 * since - 1.3 * since * since), middle.z + Math.sin(angle) * far);
        this.crumbs.setMatrixAt(n * CRUMBS + k, spot);
      }
      for (const { plane, at, up } of planes) plane.constant = up ? -(at + group.position.y) : at + group.position.y;
    }

    this.crumbs.instanceMatrix.needsUpdate = true; this.table.position.y = -dip * this.unit * 0.012;
    const tilt = 0.44, camera = this.camera, half = Math.tan((camera.fov * Math.PI) / 360), aspect = W / H;
    const across = this.reach * 1.0, updown = (this.tall * Math.cos(tilt) + this.reach * 2 * Math.sin(tilt)) * 0.55;
    const away = Math.max(across / (half * aspect), updown / half) + this.reach * 0.75;
    const look = this.tall * 0.47;
    camera.aspect = aspect; camera.position.set(0, look + Math.sin(tilt) * away, Math.cos(tilt) * away); camera.near = away * 0.1; camera.far = away * 4; camera.lookAt(0, look, 0); camera.updateProjectionMatrix();

    paint.setViewport(0, high - H, W, H); paint.setScissor(0, high - H, W, H); paint.setScissorTest(true);
    paint.clear(); paint.render(this.scene, camera);
    flat.clearRect(0, 0, W, H); flat.drawImage(paint.domElement, 0, 0, W, H, 0, 0, W, H);
    return true;
  }

  /** How many blocks have landed, and how many there are. */
  count(time: number): [number, number] { return [this.moves.filter(({ start }) => (time - start) / FALL >= HIT).length, this.moves.length]; }

  dispose() { this.trash.forEach((item) => item.dispose()); }
}
