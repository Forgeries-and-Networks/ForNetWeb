"""Generate the decorative network background of the home page.

The picture is drawn from the ForNet data model (docs/public/raw.meta.json):
every node is one entity type of the graph (person, institution, object,
entry, ...), and every thin arc is one relationship type between two of them.
Node size reflects how many relationship types an entity type has.

Usage (from the repository root):

    pip install networkx
    python tools/make_home_background.py

Writes docs/public/images/home-network-light.svg and -dark.svg.
Re-run it whenever raw.meta.json changes.
"""

import json
import math
from collections import Counter, defaultdict
from pathlib import Path

import networkx as nx

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "docs" / "public" / "raw.meta.json"
OUT_DIR = ROOT / "docs" / "public" / "images"

WIDTH, HEIGHT = 1600, 700
# The entity types sit on a circle in the right part of the picture; the left
# part stays free for the title (it is additionally faded out with a CSS mask).
CENTRE = (1250, 350)
RADIUS = 270

THEMES = {
    "light": {"edge": "#3451b2", "edge_opacity": 0.07, "node": "#3451b2", "node_opacity": 0.22,
              "accent": "#e9b949", "accent_opacity": 0.65},
    "dark": {"edge": "#a8b1ff", "edge_opacity": 0.07, "node": "#a8b1ff", "node_opacity": 0.22,
             "accent": "#e9b949", "accent_opacity": 0.50},
}
# The journal entries are the core of the data set – highlighted in gold.
ACCENT_LABEL = "entry"


def load_graph():
    data = json.loads(SOURCE.read_text(encoding="utf-8-sig"))[0]
    labels = {n["identity"]: n["labels"][0] for n in data["nodes"]}
    pairs = Counter()
    loops = Counter()
    for rel in data["relationships"]:
        s, e = rel["start"], rel["end"]
        if s == e:
            loops[s] += 1
        else:
            pairs[tuple(sorted((s, e)))] += 1
    return labels, pairs, loops


def layout(labels, pairs):
    """Place the entity types on a circle.

    The order around the circle follows a force-directed layout, so entity
    types that share many relationship types end up next to each other.
    """
    g = nx.Graph()
    g.add_nodes_from(labels)
    for (a, b), k in pairs.items():
        g.add_edge(a, b, weight=1 + math.log(k))
    pos = nx.spring_layout(g, seed=7, k=1.4, iterations=300, weight="weight")
    mx = sum(p[0] for p in pos.values()) / len(pos)
    my = sum(p[1] for p in pos.values()) / len(pos)
    order = sorted(pos, key=lambda n: math.atan2(pos[n][1] - my, pos[n][0] - mx))
    cx, cy = CENTRE
    return {n: (cx + RADIUS * math.cos(2 * math.pi * i / len(order) - math.pi / 2),
                cy + RADIUS * math.sin(2 * math.pi * i / len(order) - math.pi / 2))
            for i, n in enumerate(order)}


def arcs(pos, pairs):
    """One curve per relationship type, bent towards the centre of the circle.

    Parallel relationship types between the same two entity types fan out
    slightly, so busy connections appear as soft bundles of lines.
    """
    cx, cy = CENTRE
    paths = []
    for (a, b), k in sorted(pairs.items()):
        (ax, ay), (bx, by) = pos[a], pos[b]
        mx, my = (ax + bx) / 2, (ay + by) / 2
        # control point: between the chord's midpoint and the circle's centre
        px, py = mx + (cx - mx) * 0.55, my + (cy - my) * 0.55
        dx, dy = bx - ax, by - ay
        length = math.hypot(dx, dy) or 1
        nx_, ny_ = -dy / length, dx / length
        spread = min(0.35 * length, 2.2 * k)
        for i in range(k):
            t = (i / (k - 1) - 0.5) if k > 1 else 0
            ctrl_x, ctrl_y = px + nx_ * t * spread * 2, py + ny_ * t * spread * 2
            paths.append(f"M{ax:.1f} {ay:.1f}Q{ctrl_x:.1f} {ctrl_y:.1f} {bx:.1f} {by:.1f}")
    return paths


def loops_paths(pos, loops, centre):
    """Relationship types of an entity type with itself: small petals pointing outwards."""
    paths = []
    for n, k in loops.items():
        x, y = pos[n]
        ang = math.atan2(y - centre[1], x - centre[0])
        for i in range(k):
            r = 14 + i * 0.9
            spread = 0.45
            p1 = (x + r * 2 * math.cos(ang - spread), y + r * 2 * math.sin(ang - spread))
            p2 = (x + r * 2 * math.cos(ang + spread), y + r * 2 * math.sin(ang + spread))
            paths.append(f"M{x:.1f} {y:.1f}C{p1[0]:.1f} {p1[1]:.1f} {p2[0]:.1f} {p2[1]:.1f} {x:.1f} {y:.1f}")
    return paths


def render(theme, labels, pos, pairs, loops):
    c = THEMES[theme]
    degree = defaultdict(int)
    for (a, b), k in pairs.items():
        degree[a] += k
        degree[b] += k
    for n, k in loops.items():
        degree[n] += k
    centre = CENTRE
    edge_paths = arcs(pos, pairs) + loops_paths(pos, loops, centre)
    out = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" '
        f'preserveAspectRatio="xMaxYMid slice" aria-hidden="true">',
        f'<g fill="none" stroke="{c["edge"]}" stroke-opacity="{c["edge_opacity"]}" stroke-width="1">',
        *[f'<path d="{d}"/>' for d in edge_paths],
        '</g>',
    ]
    for n, (x, y) in pos.items():
        r = 3 + 1.1 * math.sqrt(degree[n])
        accent = labels[n] == ACCENT_LABEL
        fill = c["accent"] if accent else c["node"]
        opacity = c["accent_opacity"] if accent else c["node_opacity"]
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}" fill-opacity="{opacity}"/>')
    out.append("</svg>")
    return "\n".join(out) + "\n"


def main():
    labels, pairs, loops = load_graph()
    pos = layout(labels, pairs)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for theme in THEMES:
        path = OUT_DIR / f"home-network-{theme}.svg"
        path.write_text(render(theme, labels, pos, pairs, loops), encoding="utf-8")
        print(f"wrote {path.relative_to(ROOT)} ({path.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
