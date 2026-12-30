"""Slice the site's own print files into contour outlines for the artwork.
Run: python3 scripts/make-layers.py   (needs numpy). Writes public/layers/<id>.json"""
import json, re, struct, sys, zipfile
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent / "public"
Q = 0.2  # stored step in mm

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

def loops(v, f, z):
    _, inv = np.unique(np.round(v, 3), axis=0, return_inverse=True); return inv.reshape(-1)[f]

def rdp(p, eps):
    if len(p) < 3: return p
    a, b = p[0], p[-1]; d = b - a; n = np.hypot(*d)
    dist = np.hypot(*(p - a).T) if n < 1e-9 else np.abs(d[0] * (p[:, 1] - a[1]) - d[1] * (p[:, 0] - a[0])) / n
    i = int(dist.argmax())
    return np.vstack([rdp(p[: i + 1], eps)[:-1], rdp(p[i:], eps)]) if dist[i] > eps else np.array([a, b])

def slices(v, f, zs, eps):
    ids = loops(v, f, 0); vv = np.zeros((ids.max() + 1, 3)); vv[ids.ravel()] = np.round(v, 3)[f.ravel()]
    tz = vv[:, 2][ids]; lo, hi = tz.min(1), tz.max(1)
    for z in zs:
        links = {}; pts = {}
        for t in ids[(lo < z) & (hi > z)]:
            keys = []
            for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                za, zb = vv[a, 2], vv[b, 2]
                if (za < z) != (zb < z):
                    k = (min(a, b), max(a, b)); keys.append(k)
                    if k not in pts: s = (z - za) / (zb - za); pts[k] = vv[a, :2] + s * (vv[b, :2] - vv[a, :2])
            if len(keys) == 2: links.setdefault(keys[0], []).append(keys[1]); links.setdefault(keys[1], []).append(keys[0])
        found = []; seen = set()
        for start in links:
            if start in seen: continue
            path = [start]; seen.add(start)
            while True:
                n = next((k for k in links[path[-1]] if k not in seen), None)
                if n is None: break
                path.append(n); seen.add(n)
            p = np.array([pts[k] for k in path])
            if len(p) < 3: continue
            h = len(p) // 2; p = np.vstack([rdp(p[: h + 1], eps)[:-1], rdp(np.vstack([p[h:], p[:1]]), eps)[:-1]])
            if len(p) > 2: found.append(p)
        yield found

def write(name, parts, count, colors, eps=0.18):
    pts = np.vstack([p[0] for p in parts]); lo, hi = pts.min(0), pts.max(0); c = (lo + hi) / 2
    parts = [(v - [c[0], c[1], lo[2]], f, k) for v, f, k in parts]; H = hi[2] - lo[2]
    zs = (np.arange(count) + 0.503) * H / count; layers = [[] for _ in zs]
    for v, f, k in parts:
        for i, ls in enumerate(slices(v, f, zs, eps)):
            if ls: layers[i].append([k] + [np.round(p / Q).astype(int).ravel().tolist() for p in ls])
    data = {"q": Q, "h": round(float(H), 1), "size": [round(float(x), 1) for x in hi - lo], "colors": colors, "layers": layers}
    out = ROOT / "layers"; out.mkdir(exist_ok=True); text = json.dumps(data, separators=(",", ":")); (out / f"{name}.json").write_text(text)
    print(name, data["size"], count, len(text) // 1024, "KB")

if __name__ == "__main__":
    pr = ROOT / "projects"
    write("pocket-scooter", scooter(pr / "pocket-scooter-dec-2026/pocket-scooter-franz-27.3mf"), 60, ["paper", "ink", "sun", "red"], 0.12)
    pot, dish = simple_3mf(pr / "geometric-planter-dec-2026/planter-pot.3mf"), simple_3mf(pr / "geometric-planter-dec-2026/planter-drip-plate.3mf")
    flat = lambda m: m[0] - [*mid(m[0])[:2], m[0][:, 2].min()]
    lift = 151 - np.ptp(pot[0][:, 2])
    write("geometric-planter", [(flat(dish), dish[1], 1), (flat(pot) + [0, 0, lift], pot[1], 0)], 56, ["paper", "clay"], 0.25)
    for n, col in (("porcelain-reed-vase", "paper"), ("petal-twist-vase", "red"), ("leaf-bloom-vase", "leaf")):
        write(n, [(*stl(pr / f"{n}-aug-2026.stl"), 0)], 64, [col])
    write("token-trays", [(*stl(pr / "magnetic-hex-token-two-pod-starter-kit-aug-2026.stl"), 0)], 12, ["water"])
