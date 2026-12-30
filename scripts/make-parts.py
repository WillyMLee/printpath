"""Turn the site's own print files into light 3D blocks for the page.
Run: python3 scripts/make-parts.py   (needs numpy trimesh fast-simplification networkx scipy manifold3d).
Writes public/parts/<id>.json. Each print is cut into blocks that fall onto the plate and form it."""
import base64, json, re, struct, zipfile
from pathlib import Path
import manifold3d
import numpy as np
import trimesh

ROOT = Path(__file__).resolve().parent.parent / "public"

def stl(path):
    raw = path.read_bytes(); n = struct.unpack("<I", raw[80:84])[0]
    a = np.frombuffer(raw, np.dtype([("n", "<3f4"), ("v", "<9f4"), ("a", "<u2")]), n, 84)["v"].reshape(-1, 3).astype(float)
    return a, np.arange(len(a)).reshape(-1, 3)

def mesh_xml(t):
    v = np.array(re.findall(r'<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"', t), float)
    f = np.array(re.findall(r'<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"', t), int)
    return v, f

def simple_3mf(path): return mesh_xml(zipfile.ZipFile(path).read("3D/3dmodel.model").decode())

def mat(s): return np.array(s.split(), float).reshape(4, 3) if s else np.vstack([np.eye(3), [0, 0, 0]])

def bambu_parts(path):
    z = zipfile.ZipFile(path); root = z.read("3D/3dmodel.model").decode(); cfg = z.read("Metadata/model_settings.config").decode()
    names = {(o, p): n for o, body in re.findall(r'<object id="(\d+)">(.*?)</object>', cfg, re.S) for p, n in re.findall(r'<part id="(\d+)".*?key="name" value="([^"]+)"', body, re.S)}
    items = {re.search(r'objectid="(\d+)"', i)[1]: (re.search(r'transform="([^"]+)"', i) or [0, ""])[1] for i in re.findall(r"<item [^>]*>", root)}
    out = {}
    for oid, body in re.findall(r'<object id="(\d+)"[^>]*>(.*?)</object>', root, re.S):
        for c in re.findall(r"<component [^>]*>", body):
            text = z.read(re.search(r'p:path="/([^"]+)"', c)[1]).decode(); cid = re.search(r'objectid="(\d+)"', c)[1]
            v, f = mesh_xml(re.search(r'<object id="%s"[^>]*>(.*?)</object>' % cid, text, re.S)[1])
            for m in (mat((re.search(r' transform="([^"]+)"', c) or [0, ""])[1]), mat(items[oid])): v = v @ m[:3] + m[3]
            out[names[(oid, cid)]] = (v, f)
    return out

def mid(v): return (v.min(0) + v.max(0)) / 2
def turn(v, k):
    for _ in range(k % 4): v = np.c_[-v[:, 1], v[:, 0], v[:, 2]]
    return v

def scooter(path):
    """Put the flat plate's pieces where they sit on the finished scooter."""
    P = bambu_parts(path); out = []
    def add(v, f, color): out.append((v, f, color))
    def flat(name, k): v, f = P[name]; v = turn(v, k); return v - [mid(v)[0], 0, 0], f
    v, f = flat("Scooter body", 0)
    lo, hi = v[:, 1].min(), v[:, 1].max(); low = v[v[:, 2] < 8]
    if np.ptp(low[low[:, 1] < lo + 4][:, 0]) > np.ptp(low[low[:, 1] > hi - 4][:, 0]): v, f = flat("Scooter body", 2)
    add(v + [0, 57.5 - v[:, 1].max(), 11], f, 0)
    for k in (1, 3):
        v, f = flat("Handlebar", k); grips = v[np.abs(v[:, 0]) > 25]
        if grips[:, 1].mean() > mid(v)[1]: add(v + [0, -1.65 - v[:, 1].max(), 59], f, 0); break
    for k in (0, 2):
        v, f = flat("Saddle", k); c = mid(v)[1]
        if np.ptp(v[v[:, 1] > c + 8][:, 0]) > np.ptp(v[v[:, 1] < c - 8][:, 0]): add(v + [0, 48.5 - v[:, 1].max(), 38], f, 1); break
    def local(v): c = mid(v); return v - [c[0], c[1], v[:, 2].min()]
    for name, y in (("Wheel 1", -40), ("Wheel 2", 30)):
        v, f = P[name]; v = local(v); add(np.c_[v[:, 2] - 6, v[:, 0], v[:, 1]] + [0, y, 15], f, 1)
    for i, (s, y) in enumerate(((1, -40), (-1, -40), (1, 30), (-1, 30)), 1):
        v, f = P[f"Hub cap {i}"]; v = local(v); add(np.c_[s * (16 - v[:, 2]), v[:, 0] + y, v[:, 1] + 15], f, 0)
    v, f = P["Headlight lens"]; v = local(v); add(np.c_[v[:, 0], -25 - v[:, 2], v[:, 1] + 70], f, 2)
    v, f = P["Tail light"]; v = local(v); add(np.c_[v[:, 0], 47 + v[:, 2], v[:, 1] + 26.5], f, 3)
    c = mid(P["License plate"][0]); base = P["License plate"][0][:, 2].min()
    for name, color in (("License plate", 2), ("Franz '27 letters", 1)):
        v, f = P[name]; v = v - [c[0], c[1], base]; add(np.c_[-v[:, 0], 54.05 + v[:, 2], v[:, 1] + 16.3], f, color)
    return out

CREASE = np.cos(0.62)

def tidy(v, f, most):
    """One closed, lighter shape. Loose flakes are dropped."""
    m = trimesh.Trimesh(v, f, process=False); m.merge_vertices(digits_vertex=3); m.update_faces(m.nondegenerate_faces())
    bits = [b for b in m.split(only_watertight=False) if len(b.faces) > 8]; m = trimesh.util.concatenate(bits)
    if len(m.faces) > most: m = m.simplify_quadric_decimation(face_count=most, aggression=4)
    m.remove_unreferenced_vertices(); return m

def corner_normals(m):
    """Smooth across gentle curves, sharp at real edges."""
    fn, area = m.face_normals, m.area_faces; out = np.zeros((len(m.faces), 3, 3)); touching = m.vertex_faces
    for i, face in enumerate(m.faces):
        for k, at in enumerate(face):
            near = touching[at]; near = near[near >= 0]; near = near[fn[near] @ fn[i] > CREASE]; out[i, k] = (fn[near] * area[near, None]).sum(0)
    return out / np.maximum(np.linalg.norm(out, axis=2, keepdims=True), 1e-9)

def blocks(m, grid):
    """Cut a shape into a grid of solid blocks. Each keeps the look of the whole surface, and knows which faces are cuts."""
    whole = manifold3d.Manifold(manifold3d.Mesh(np.asarray(m.vertices, np.float32), np.asarray(m.faces, np.uint32)))
    if whole.status() != manifold3d.Error.NoError: raise ValueError(f"Shape isn't closed: {whole.status()}")
    lo, hi = m.bounds; edges = [np.linspace(lo[a], hi[a], grid[a] + 1) for a in range(3)]
    for a in range(3): edges[a][0] -= 1; edges[a][-1] += 1
    normals = corner_normals(m); out = []
    for z in range(grid[2]):
        for y in range(grid[1]):
            for x in range(grid[0]):
                a, b = (np.array([edges[k][n + d] for k, n in enumerate((x, y, z))]) for d in (0, 1))
                got = (whole ^ manifold3d.Manifold.cube((b - a).tolist()).translate(a.tolist())).to_mesh()
                v, f = np.asarray(got.vert_properties)[:, :3].astype(float), np.asarray(got.tri_verts)
                if len(f) < 4: continue
                t = v[f]; cut = np.zeros(len(f), bool)
                for k in range(3):
                    for side in (a, b): cut |= (np.abs(t[:, :, k] - side[k]) < 1e-3).all(1)
                n = np.repeat(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])[:, None], 3, 1); n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-9)
                skin = np.flatnonzero(~cut)
                if len(skin):
                    _, _, near = trimesh.proximity.closest_point(m, t[skin].mean(1))
                    for k in range(3):
                        w = np.clip(trimesh.triangles.points_to_barycentric(m.triangles[near], t[skin][:, k]), 0, 1); w /= w.sum(1, keepdims=True)
                        n[skin, k] = (normals[near] * w[:, :, None]).sum(1)
                order = np.r_[skin, np.flatnonzero(cut)]; out.append((t[order], n[order], len(skin)))
    return out

def pack(t, n, skin):
    """Whole numbers in a small box, as base64. Page axes: y is up."""
    up = lambda a: np.c_[a[:, 0], a[:, 2], -a[:, 1]]
    v, n = up(t.reshape(-1, 3)), up(n.reshape(-1, 3)); lo = v.min(0); step = max(float(np.ptp(v, axis=0).max()) / 4095, 1e-6)
    n = np.round(n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9) * 24) * 5
    keys, inv = np.unique(np.c_[np.round((v - lo) / step), n].astype(int), axis=0, return_inverse=True); inv = inv.reshape(-1)
    b = lambda a, kind: base64.b64encode(np.asarray(a).astype(kind).tobytes()).decode()
    return {"lo": np.round(lo, 3).tolist(), "step": round(step, 6), "p": b(keys[:, :3], "<u2"), "n": b(keys[:, 3:], "i1"), "i": b(inv, "<u2"), "skin": int(skin * 3)}

def write(name, parts):
    """parts: (vertices, triangles, color, most triangles, blocks across, deep and tall)"""
    pts = np.vstack([p[0] for p in parts]); lo, hi = pts.min(0), pts.max(0); c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]; out = []
    for v, f, color, most, grid in parts:
        for t, n, skin in blocks(tidy(v - c, f, most), grid): out.append({"color": color, **pack(t, n, skin)})
    out.sort(key=lambda p: p["lo"][1])
    data = {"size": [round(float(x), 1) for x in (hi - lo)[[0, 2, 1]]], "parts": out}
    folder = ROOT / "parts"; folder.mkdir(exist_ok=True); text = json.dumps(data, separators=(",", ":")); (folder / f"{name}.json").write_text(text)
    print(name, data["size"], len(out), "blocks", len(text) // 1024, "KB")

if __name__ == "__main__":
    pr = ROOT / "projects"; colors = ["paper", "ink", "sun", "red"]
    body, bars, saddle, front, back, h1, h2, h3, h4, lens, tail, plate, letters = scooter(pr / "pocket-scooter-dec-2026/pocket-scooter-franz-27.3mf")
    p = lambda part, most, grid=(1, 1, 1): (part[0], part[1], colors[part[2]], most, grid)
    write("pocket-scooter", [p(front, 2400), p(back, 2400), p(body, 9000, (1, 4, 3)), p(h1, 700), p(h2, 700), p(h3, 700), p(h4, 700), p(plate, 400), p(letters, 1100), p(tail, 900), p(saddle, 3000, (1, 2, 1)), p(bars, 5000, (3, 1, 1)), p(lens, 1200)])
    pot, dish = simple_3mf(pr / "geometric-planter-dec-2026/planter-pot.3mf"), simple_3mf(pr / "geometric-planter-dec-2026/planter-drip-plate.3mf")
    flat = lambda m: m[0] - [*mid(m[0])[:2], m[0][:, 2].min()]
    lift = 151 - np.ptp(pot[0][:, 2])
    write("geometric-planter", [(flat(dish), dish[1], "clay", 3000, (2, 2, 1)), (flat(pot) + [0, 0, lift], pot[1], "paper", 14000, (3, 3, 3))])
    for n, color in (("porcelain-reed-vase", "paper"), ("petal-twist-vase", "red"), ("leaf-bloom-vase", "leaf")):
        write(n, [(*stl(pr / f"{n}-aug-2026.stl"), color, 14000, (2, 2, 6))])
    v, f = stl(pr / "magnetic-hex-token-two-pod-starter-kit-aug-2026.stl"); m = trimesh.Trimesh(v, f, process=False); m.merge_vertices(digits_vertex=3)
    write("token-trays", [(x.vertices, x.faces, "water" if len(x.faces) < 100 else "ink", 400, (2, 2, 1) if len(x.faces) < 100 else (1, 1, 1)) for x in m.split()])
