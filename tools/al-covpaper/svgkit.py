"""svgkit: OCR-exam-style line diagrams as SVG strings.

Units are CSS px at 96 dpi (1 px = 0.75 pt). The paper's text column is 640 px wide,
so keep diagrams <= 600 px wide. Text is Arial-metric (Liberation Sans) 14.5 px ~ 11 pt,
matching the question text. Everything is black line art on white; the only fill
allowed besides black/white is light grey (#d9d9d9) for solids such as blocks or liquids.

Typical use:
    from svgkit import *
    b = Box()
    b += resistor(200, 100, 'h') + cell(100, 100, 'h') + wire([(80,100),(80,40),(320,40),(320,100)])
    b += label(200, 80, 'R', italic=True)
    svg = b.svg(400, 160)          # width, height in px

Graphs:
    g = Graph(x=60, y=20, w=360, h=240, xr=(0, 50, 5), yr=(0, 80, 10), xlabel='θ / °C', ylabel='R / Ω', grid=True)
    g.curve(lambda t: 80*math.exp(-t/20))      # or g.points([(x,y),...]) / g.line((x0,y0),(x1,y1))
    svg = Box(g.render()).svg(460, 300)
"""
import math

FONT = "Liberation Sans, Arial, Helvetica, sans-serif"
INK = "#000"
W = 1.3          # standard line width
FS = 14.5        # standard label size


def _f(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


class Box:
    def __init__(self, *parts):
        self.parts = list(parts)

    def __iadd__(self, other):
        self.parts.append(other if isinstance(other, str) else "".join(other))
        return self

    def svg(self, w, h):
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{_f(w)}" height="{_f(h)}" viewBox="0 0 {_f(w)} {_f(h)}" '
                f'font-family="{FONT}" font-size="{FS}" fill="none" stroke="{INK}" stroke-width="{W}" '
                f'stroke-linecap="round" stroke-linejoin="round">' + "".join(self.parts) + "</svg>")


# ---------- primitives ----------
def line(x1, y1, x2, y2, w=W, dash=None, color=INK):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<line x1="{_f(x1)}" y1="{_f(y1)}" x2="{_f(x2)}" y2="{_f(y2)}" stroke="{color}" stroke-width="{w}"{d}/>'


def wire(points, w=W):
    return f'<polyline points="{" ".join(f"{_f(x)},{_f(y)}" for x, y in points)}" stroke-width="{w}"/>'


def poly(points, fill="none", w=W, close=True, dash=None):
    tag = "polygon" if close else "polyline"
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<{tag} points="{" ".join(f"{_f(x)},{_f(y)}" for x, y in points)}" fill="{fill}" stroke-width="{w}"{d}/>'


def rect(x, y, w, h, fill="none", sw=W, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<rect x="{_f(x)}" y="{_f(y)}" width="{_f(w)}" height="{_f(h)}" fill="{fill}" stroke-width="{sw}"{d}/>'


def circle(cx, cy, r, fill="none", sw=W):
    return f'<circle cx="{_f(cx)}" cy="{_f(cy)}" r="{_f(r)}" fill="{fill}" stroke-width="{sw}"/>'


def dot(x, y, r=3):
    return circle(x, y, r, fill=INK, sw=0)


def path(d, fill="none", sw=W, dash=None):
    ds = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<path d="{d}" fill="{fill}" stroke-width="{sw}"{ds}/>'


def label(x, y, s, anchor="middle", italic=False, bold=False, size=FS, rotate=None):
    """Text. Use <tspan font-style='italic'> inside s for mixed italics, e.g. var('R')+' / Ω'.
    y is the text baseline. Units upright, symbols for quantities italic (OCR convention)."""
    st = (' font-style="italic"' if italic else "") + (' font-weight="bold"' if bold else "")
    rt = f' transform="rotate({rotate} {_f(x)} {_f(y)})"' if rotate is not None else ""
    return f'<text x="{_f(x)}" y="{_f(y)}" text-anchor="{anchor}" font-size="{size}" fill="{INK}" stroke="none"{st}{rt}>{s}</text>'


def var(s):
    """Italic quantity symbol inside a label: label(10,10, var('v')+' / m s<tspan baseline-shift=\"super\" font-size=\"10\">−1</tspan>')"""
    return f'<tspan font-style="italic">{s}</tspan>'


def sup(s):
    return f'<tspan baseline-shift="super" font-size="10">{s}</tspan>'


def sub(s):
    return f'<tspan baseline-shift="sub" font-size="10">{s}</tspan>'


def arrowhead(x, y, ang, size=9, filled=True):
    a1, a2 = ang + math.radians(155), ang - math.radians(155)
    p = [(x, y), (x + size * math.cos(a1), y + size * math.sin(a1)), (x + size * math.cos(a2), y + size * math.sin(a2))]
    return poly(p, fill=INK if filled else "none", w=1)


def arrow(x1, y1, x2, y2, w=W, head=9, both=False, dash=None):
    ang = math.atan2(y2 - y1, x2 - x1)
    out = line(x1, y1, x2, y2, w, dash) + arrowhead(x2, y2, ang, head)
    if both:
        out += arrowhead(x1, y1, ang + math.pi, head)
    return out


def dim(x1, y1, x2, y2, text, off=0, side=-1, italic=True):
    """Double-headed dimension arrow with a label at the midpoint (side=-1 above/left, +1 below/right)."""
    ang = math.atan2(y2 - y1, x2 - x1)
    nx, ny = -math.sin(ang) * off, math.cos(ang) * off
    mx, my = (x1 + x2) / 2 + nx, (y1 + y2) / 2 + ny
    lx, ly = mx + side * 14 * -math.sin(ang), my + side * 14 * math.cos(ang) + 5
    return arrow(x1 + nx, y1 + ny, x2 + nx, y2 + ny, w=1, head=7, both=True) + label(lx, ly, text, italic=italic)


def angle_arc(cx, cy, r, a0, a1, text=None, tr=None):
    """Arc from angle a0 to a1 (degrees, 0 = +x, counter-clockwise positive as on paper, i.e. up)."""
    p0 = (cx + r * math.cos(math.radians(a0)), cy - r * math.sin(math.radians(a0)))
    p1 = (cx + r * math.cos(math.radians(a1)), cy - r * math.sin(math.radians(a1)))
    large = 1 if abs(a1 - a0) > 180 else 0
    sweep = 0 if a1 > a0 else 1
    out = path(f"M{_f(p0[0])},{_f(p0[1])} A{_f(r)},{_f(r)} 0 {large} {sweep} {_f(p1[0])},{_f(p1[1])}", sw=1)
    if text:
        am = math.radians((a0 + a1) / 2); rr = tr or r + 13
        out += label(cx + rr * math.cos(am), cy - rr * math.sin(am) + 5, text)
    return out


def hatch_ground(x1, x2, y, step=8):
    """Fixed surface (ceiling/wall/floor) with short diagonal hatching below the line."""
    out = line(x1, y, x2, y)
    x = x1
    while x < x2 - 1:
        out += line(x, y + 7, x + 7, y, w=0.8)
        x += step
    return out


def hatch_wall(x, y1, y2, step=8, left=True):
    out = line(x, y1, x, y2)
    y = y1
    s = -1 if left else 1
    while y < y2 - 1:
        out += line(x + s * 7, y + 7, x, y, w=0.8)
        y += step
    return out


# ---------- circuit symbols (centre x,y; 'h' or 'v'; each spans L = 40 px between its terminals) ----------
L = 40


def _rot(cx, cy, pts, o):
    if o == "h":
        return [(cx + dx, cy + dy) for dx, dy in pts]
    return [(cx - dy, cy + dx) for dx, dy in pts]


def _leads(cx, cy, o, half_body):
    if o == "h":
        return line(cx - L / 2, cy, cx - half_body, cy) + line(cx + half_body, cy, cx + L / 2, cy)
    return line(cx, cy - L / 2, cx, cy - half_body) + line(cx, cy + half_body, cx, cy + L / 2)


def resistor(cx, cy, o="h", extra=""):
    p = _rot(cx, cy, [(-18, -7), (18, -7), (18, 7), (-18, 7)], o)
    return _leads(cx, cy, o, 18) + poly(p, fill="#fff") + extra


def variable_resistor(cx, cy, o="h"):
    a = _rot(cx, cy, [(-16, 13), (16, -13)], o)
    return resistor(cx, cy, o) + arrow(a[0][0], a[0][1], a[1][0], a[1][1], w=1, head=7)


def thermistor(cx, cy, o="h"):
    a = _rot(cx, cy, [(-20, 13), (-12, 13), (16, -13)], o)
    return resistor(cx, cy, o) + wire(a, w=1)


def ldr(cx, cy, o="h"):
    c = circle(cx, cy, 22, fill="none")
    a1 = _rot(cx, cy, [(-34, -34), (-16, -16)], o)
    a2 = _rot(cx, cy, [(-22, -40), (-4, -22)], o)
    return resistor(cx, cy, o) + c + arrow(*a1[0], *a1[1], w=1, head=6) + arrow(*a2[0], *a2[1], w=1, head=6)


def cell(cx, cy, o="h", flip=False):
    s = -1 if flip else 1
    a = _rot(cx, cy, [(-4 * s, -14), (-4 * s, 14)], o)
    b = _rot(cx, cy, [(4 * s, -7), (4 * s, 7)], o)
    return _leads(cx, cy, o, 4) + line(*a[0], *a[1]) + line(*b[0], *b[1], w=3.2)


def battery(cx, cy, o="h"):
    out = _leads(cx, cy, o, 12)
    for off in (-8, 8):
        a = _rot(cx, cy, [(off - 4, -14), (off - 4, 14)], o)
        b = _rot(cx, cy, [(off + 4, -7), (off + 4, 7)], o)
        out += line(*a[0], *a[1]) + line(*b[0], *b[1], w=3.2)
    m = _rot(cx, cy, [(-4, 0), (4, 0)], o)
    return out + line(*m[0], *m[1], w=1, dash="2 3")


def meter(cx, cy, letter, o="h"):
    return _leads(cx, cy, o, 13) + circle(cx, cy, 13, fill="#fff") + label(cx, cy + 5.5, letter, size=15)


def ammeter(cx, cy, o="h"):
    return meter(cx, cy, "A", o)


def voltmeter(cx, cy, o="h"):
    return meter(cx, cy, "V", o)


def lamp(cx, cy, o="h"):
    r = 12
    d = r / math.sqrt(2)
    return _leads(cx, cy, o, r) + circle(cx, cy, r, fill="#fff") + line(cx - d, cy - d, cx + d, cy + d) + line(cx - d, cy + d, cx + d, cy - d)


def diode(cx, cy, o="h", led=False):
    t = _rot(cx, cy, [(-9, -10), (-9, 10), (9, 0)], o)
    bar = _rot(cx, cy, [(9, -10), (9, 10)], o)
    out = _leads(cx, cy, o, 9) + poly(t, fill="#fff") + line(*bar[0], *bar[1])
    if led:
        for k in (0, 9):
            a = _rot(cx, cy, [(0 + k, -14), (10 + k, -26)], o)
            out += arrow(*a[0], *a[1], w=1, head=6)
    return out


def switch(cx, cy, o="h", closed=False):
    a = _rot(cx, cy, [(-12, 0), (12, -12 if not closed else 0)], o)
    return _leads(cx, cy, o, 12) + dot(*_rot(cx, cy, [(-12, 0)], o)[0], 2.5) + dot(*_rot(cx, cy, [(12, 0)], o)[0], 2.5) + line(*a[0], *a[1])


def terminal(x, y):
    return circle(x, y, 3.5, fill="#fff")


# ---------- graphs on OCR-style graph paper ----------
class Graph:
    """Axes (optionally on 2 mm / 1 cm graph paper) with data mapping.
    xr / yr = (min, max, tick step). Labels like 'V / V' — pass HTML-safe strings; use var() for italics."""

    def __init__(self, x, y, w, h, xr, yr, xlabel="", ylabel="", grid=True, minor=5, origin_label=True, ticks=True):
        self.x, self.y, self.w, self.h = x, y, w, h
        self.xr, self.yr = xr, yr
        self.xlabel, self.ylabel, self.grid, self.minor = xlabel, ylabel, grid, minor
        self.body = []
        self.ticks = ticks
        self.origin_label = origin_label

    def X(self, v):
        return self.x + (v - self.xr[0]) / (self.xr[1] - self.xr[0]) * self.w

    def Y(self, v):
        return self.y + self.h - (v - self.yr[0]) / (self.yr[1] - self.yr[0]) * self.h

    def curve(self, f, a=None, b=None, n=200, w=1.6, dash=None):
        a = self.xr[0] if a is None else a
        b = self.xr[1] if b is None else b
        pts = [(self.X(a + (b - a) * i / n), self.Y(f(a + (b - a) * i / n))) for i in range(n + 1)]
        self.body.append(poly(pts, close=False, w=w, dash=dash))

    def line(self, p, q, w=1.6, dash=None):
        self.body.append(line(self.X(p[0]), self.Y(p[1]), self.X(q[0]), self.Y(q[1]), w, dash))

    def points(self, pts, size=4.5):
        for px, py in pts:
            X, Y = self.X(px), self.Y(py)
            self.body.append(line(X - size, Y - size, X + size, Y + size, 1.1) + line(X - size, Y + size, X + size, Y - size, 1.1))

    def error_bars(self, pts):
        """pts = [(x, y, dy)]"""
        for px, py, dy in pts:
            X = self.X(px)
            self.body.append(line(X, self.Y(py - dy), X, self.Y(py + dy), 1) + line(X - 4, self.Y(py - dy), X + 4, self.Y(py - dy), 1) + line(X - 4, self.Y(py + dy), X + 4, self.Y(py + dy), 1))

    def raw(self, s):
        self.body.append(s)

    def render(self):
        out = []
        x0, x1, xs = self.xr
        y0, y1, ys = self.yr
        if self.grid:
            nxm = round((x1 - x0) / xs)
            nym = round((y1 - y0) / ys)
            for i in range(nxm * self.minor + 1):
                X = self.x + self.w * i / (nxm * self.minor)
                out.append(line(X, self.y, X, self.y + self.h, 0.8 if i % self.minor == 0 else 0.3))
            for j in range(nym * self.minor + 1):
                Y = self.y + self.h * j / (nym * self.minor)
                out.append(line(self.x, Y, self.x + self.w, Y, 0.8 if j % self.minor == 0 else 0.3))
        out.append(line(self.x, self.y + self.h, self.x + self.w + (0 if self.grid else 14), self.y + self.h, 1.3))
        out.append(line(self.x, self.y + self.h, self.x, self.y - (0 if self.grid else 14), 1.3))
        if not self.grid:
            out.append(arrowhead(self.x + self.w + 14, self.y + self.h, 0, 8))
            out.append(arrowhead(self.x, self.y - 14, -math.pi / 2, 8))
        if self.ticks:
            v = x0
            while v <= x1 + 1e-9:
                X = self.X(v)
                out.append(line(X, self.y + self.h, X, self.y + self.h + 5, 1))
                if v != x0 or self.origin_label:
                    out.append(label(X, self.y + self.h + 20, _num(v), size=13))
                v += xs
            v = y0
            while v <= y1 + 1e-9:
                Y = self.Y(v)
                out.append(line(self.x - 5, Y, self.x, Y, 1))
                if True:
                    out.append(label(self.x - 9, Y + 4.5, _num(v), anchor="end", size=13))
                v += ys
        if self.xlabel:
            out.append(label(self.x + self.w, self.y + self.h + 40, self.xlabel, anchor="end"))
        if self.ylabel:
            out.append(label(self.x - 12, self.y - 10, self.ylabel, anchor="end"))
        return "".join(out + self.body)


def _num(v):
    if abs(v - round(v)) < 1e-9:
        return str(int(round(v)))
    return f"{v:g}"


# ---------- a few apparatus shapes ----------
def block(x, y, w, h, shade=True):
    return rect(x, y, w, h, fill="#d9d9d9" if shade else "#fff")


def ball(cx, cy, r=10, shade=True):
    return circle(cx, cy, r, fill="#d9d9d9" if shade else "#fff")


def spring_coil(x, y1, y2, width=14, turns=10):
    """Vertical zig-zag spring from (x,y1) to (x,y2)."""
    pts = [(x, y1)]
    n = turns * 2
    for i in range(1, n):
        pts.append((x + (width if i % 2 else -width) / 2 * 2 / 2, y1 + (y2 - y1) * i / n))
    pts.append((x, y2))
    return poly(pts, close=False, w=1.2)
