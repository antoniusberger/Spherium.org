#!/usr/bin/env python3
"""
Adds compact simplified per-country border polygons (keyed by ISO) to data/world_meta.json
so clicking any country on the 3D globe identifies it accurately and highlights its exact borders.
"""
import json
import math
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_COUNTRIES = os.path.join(BASE_DIR, "data", "raw", "ne_50m_admin_0_countries.geojson")
META_PATH = os.path.join(BASE_DIR, "data", "world_meta.json")


def point_seg_dist_km(px, py, ax, ay, bx, by):
    cos_lat = math.cos(math.radians(py))
    x0, y0 = px * cos_lat * 111.32, py * 110.574
    x1, y1 = ax * cos_lat * 111.32, ay * 110.574
    x2, y2 = bx * cos_lat * 111.32, by * 110.574
    dx, dy = x2 - x1, y2 - y1
    l2 = dx * dx + dy * dy
    if l2 < 1e-12:
        return math.hypot(x0 - x1, y0 - y1)
    t = max(0.0, min(1.0, ((x0 - x1) * dx + (y0 - y1) * dy) / l2))
    return math.hypot(x0 - (x1 + t * dx), y0 - (y1 + t * dy))


def douglas_peucker(pts, tol_km=12.0):
    n = len(pts)
    if n <= 3:
        return pts
    keep = [False] * n
    keep[0] = True
    keep[-1] = True
    stack = [(0, n - 1)]
    while stack:
        i0, i1 = stack.pop()
        if i1 <= i0 + 1:
            continue
        ax, ay = pts[i0]
        bx, by = pts[i1]
        max_d = -1.0
        idx = -1
        for i in range(i0 + 1, i1):
            d = point_seg_dist_km(pts[i][0], pts[i][1], ax, ay, bx, by)
            if d > max_d:
                max_d = d
                idx = i
        if max_d > tol_km and idx != -1:
            keep[idx] = True
            stack.append((i0, idx))
            stack.append((idx, i1))
    return [pts[i] for i in range(n) if keep[i]]


def main():
    with open(META_PATH, "r", encoding="utf-8") as f:
        meta = json.load(f)
    with open(RAW_COUNTRIES, "r", encoding="utf-8") as f:
        raw = json.load(f)

    country_polys = {}
    for idx, feat in enumerate(raw["features"]):
        props = feat["properties"]
        geom = feat.get("geometry")
        if not geom:
            continue
        iso = props.get("ISO_A2") or ""
        if iso == "-99" or not iso:
            iso = props.get("ISO_A2_EH") or props.get("ADM0_A3") or f"X{idx}"

        gtype = geom["type"]
        raw_polys = []
        if gtype == "Polygon":
            raw_polys = [geom["coordinates"][0]]
        elif gtype == "MultiPolygon":
            raw_polys = [p[0] for p in geom["coordinates"] if p and len(p[0]) >= 4]

        rings_out = []
        for outer in raw_polys:
            if len(outer) < 4:
                continue
            simp = douglas_peucker([(p[0], p[1]) for p in outer], tol_km=11.0)
            if len(simp) >= 4:
                rings_out.append([[round(p[0], 2), round(p[1], 2)] for p in simp])
        if rings_out:
            country_polys[iso] = rings_out

    meta["countryPolys"] = country_polys
    # Remove redundant flat 'borders' array since countryPolys contains all borders cleanly!
    if "borders" in meta:
        del meta["borders"]

    with open(META_PATH, "w", encoding="utf-8") as f:
        json.dump(meta, f, separators=(",", ":"), ensure_ascii=False)

    print(f"Updated world_meta.json with {len(country_polys)} country polygons ({os.path.getsize(META_PATH)/1024:.1f} KB)")


if __name__ == "__main__":
    main()
