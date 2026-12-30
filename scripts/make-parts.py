"""Turn the site's own print files into light 3D pieces for the page.
Run: python3 scripts/make-parts.py   (needs numpy trimesh fast-simplification networkx shapely mapbox_earcut).
Writes public/parts/<id>.json. Pieces are listed in the order they drop onto the plate."""
import base64, json, re, struct, zipfile
from pathlib import Path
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

def pack(v, f):
    """Whole numbers in a small box, as base64. Page axes: y is up."""
    v = np.c_[v[:, 0], v[:, 2], -v[:, 1]]; lo = v.min(0); step = max(float(np.ptp(v, axis=0).max()) / 65535, 1e-6)
    b = lambda a, t: base64.b64encode(np.asarray(a).astype(t).tobytes()).decode()
    return {"lo": np.round(lo, 3).tolist(), "step": step, "p": b(np.round((v - lo) / step), "<u2"), "i": b(f.ravel(), "<u2" if len(v) < 65536 else "<u4")}

def tidy(v, f, most):
    m = trimesh.Trimesh(v, f, process=False); m.merge_vertices(digits_vertex=3); m.update_faces(m.nondegenerate_faces())
    if len(m.faces) > most: m = m.simplify_quadric_decimation(face_count=most, aggression=4)
    m.remove_unreferenced_vertices(); return m

def write(name, parts):
    """parts: (vertices, triangles, color, most triangles, side it comes from, number of blocks it stacks up from)"""
    pts = np.vstack([p[0] for p in parts]); lo, hi = pts.min(0), pts.max(0); c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]
    out = []
    for v, f, color, most, side, blocks in parts:
        m = tidy(v - c, f, most); piece = {"color": color, **pack(m.vertices, m.faces)}
        if side: piece["from"] = [side[0], side[2], -side[1]]
        if blocks > 1:
            z0, z1 = m.bounds[:, 2]; piece["cuts"] = []
            for z in np.linspace(z0, z1, blocks + 1)[1:-1]:
                flat, to3d = m.section([0, 0, 1], [0, 0, z + 0.013]).to_2D(); vs, fs, n = [], [], 0
                for shape in flat.polygons_full:
                    pv, pf = trimesh.creation.triangulate_polygon(shape, engine="earcut"); vs.append(pv); fs.append(pf + n); n += len(pv)
                vs = trimesh.transform_points(np.c_[np.vstack(vs), np.zeros(n)], to3d)
                piece["cuts"].append({"at": round(float(z), 3), **pack(vs, np.vstack(fs))})
        out.append(piece)
    data = {"size": [round(float(x), 1) for x in (hi - lo)[[0, 2, 1]]], "parts": out}
    folder = ROOT / "parts"; folder.mkdir(exist_ok=True); text = json.dumps(data, separators=(",", ":")); (folder / f"{name}.json").write_text(text)
    print(name, data["size"], len(out), "pieces", len(text) // 1024, "KB")

if __name__ == "__main__":
    pr = ROOT / "projects"; colors = ["paper", "ink", "sun", "red"]
    body, bars, saddle, front, back, h1, h2, h3, h4, lens, tail, plate, letters = scooter(pr / "pocket-scooter-dec-2026/pocket-scooter-franz-27.3mf")
    p = lambda part, most, side=None: (part[0], part[1], colors[part[2]], most, side, 1)
    write("pocket-scooter", [p(front, 2400), p(back, 2400), p(body, 9000), p(h1, 700, [1, 0, 0]), p(h2, 700, [-1, 0, 0]), p(h3, 700, [1, 0, 0]), p(h4, 700, [-1, 0, 0]),
        p(plate, 400, [0, 1, 0]), p(letters, 1100, [0, 1, 0]), p(tail, 900, [0, 1, 0]), p(saddle, 3000), p(bars, 5000), p(lens, 1200, [0, -1, 0])])
    pot, dish = simple_3mf(pr / "geometric-planter-dec-2026/planter-pot.3mf"), simple_3mf(pr / "geometric-planter-dec-2026/planter-drip-plate.3mf")
    flat = lambda m: m[0] - [*mid(m[0])[:2], m[0][:, 2].min()]
    lift = 151 - np.ptp(pot[0][:, 2])
    write("geometric-planter", [(flat(dish), dish[1], "clay", 3000, None, 1), (flat(pot) + [0, 0, lift], pot[1], "paper", 14000, None, 4)])
    for n, color in (("porcelain-reed-vase", "paper"), ("petal-twist-vase", "red"), ("leaf-bloom-vase", "leaf")):
        write(n, [(*stl(pr / f"{n}-aug-2026.stl"), color, 14000, None, 6)])
    v, f = stl(pr / "magnetic-hex-token-two-pod-starter-kit-aug-2026.stl"); m = trimesh.Trimesh(v, f, process=False); m.merge_vertices(digits_vertex=3)
    write("token-trays", [(x.vertices, x.faces, "water" if len(x.faces) < 100 else "ink", 400, None, 1) for x in sorted(m.split(), key=lambda x: (len(x.faces) > 100, x.bounds[0][0]))])
