#!/usr/bin/env python3
"""
SPHERIUM / Euro-Rail Relief — Global Railway Vector Processing & Compression Pipeline
=====================================================================================
Sources (Open Data / Public Domain):
  - Natural Earth 1:10m Railroads (Global + North America Supplement, Public Domain)
  - Natural Earth 1:50m Admin 0 Countries (Public Domain)
  - Natural Earth 1:10m Populated Places (Public Domain)
  - Curated 2018-2025 Modern National Rail Corridors (Laos-China, UAE Etihad Rail,
    Saudi Haramain HSR, Morocco Al Boraq HSR, Kenya SGR, Ethiopia-Djibouti,
    Indonesia Jakarta-Bandung HSR, Singapore, Qatar, Nepal, Afghanistan, Nigeria, Puerto Rico)
"""

import json
import math
import os
import struct
import gzip
from collections import defaultdict

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(BASE_DIR, "data", "raw")
OUT_DIR = os.path.join(BASE_DIR, "data")

EARTH_RADIUS_KM = 6371.0088
QUANT_SCALE = 400.0  # 0.0025 deg ~ 278m (+-300m spec)

# Verified modern national rail corridors missing from Natural Earth 10m
# Format: (class, [[lon, lat], ...])  where 0=Fernverkehr, 1=Regional, 2=Nahverkehr
MODERN_RAIL_CORRIDORS = [
    # Laos: China-Laos Railway (Kunming/Mohan border -> Boten -> Luang Prabang -> Vang Vieng -> Vientiane -> Nong Khai)
    (0, [[101.66, 21.24], [101.67, 21.18], [101.51, 20.69], [102.14, 19.89], [102.45, 18.93], [102.63, 17.97], [102.74, 17.88]]),
    # UAE: Etihad Rail Mainline (Al Ghuwaifat -> Ruwais -> Tarif -> Abu Dhabi -> Dubai -> Sharjah -> Fujairah)
    (0, [[51.60, 24.13], [52.73, 24.11], [53.78, 24.06], [54.55, 24.34], [55.12, 24.92], [55.52, 25.28], [56.33, 25.13]]),
    # Qatar: Doha Metro (Al Wakrah -> Doha -> Lusail) & East-West
    (2, [[51.60, 25.17], [51.53, 25.28], [51.52, 25.42]]),
    (2, [[51.43, 25.31], [51.53, 25.28], [51.61, 25.27]]),
    # Singapore: MRT Trunk & Johor Bahru link
    (2, [[103.77, 1.45], [103.75, 1.38], [103.74, 1.33], [103.85, 1.29], [103.99, 1.36]]),
    (2, [[103.64, 1.34], [103.74, 1.33], [103.85, 1.29], [103.90, 1.40]]),
    # Saudi Arabia: Haramain High-Speed Railway (Makkah -> Jeddah -> KAEC -> Madinah)
    (0, [[39.80, 21.42], [39.21, 21.50], [39.11, 22.41], [39.65, 24.47]]),
    # Saudi Arabia: SAR North-South Railway (Riyadh -> Majmaah -> Qassim -> Hail -> Al-Jouf -> Qurayyat)
    (0, [[46.72, 24.65], [45.36, 25.90], [43.97, 26.33], [41.70, 27.51], [40.20, 29.97], [37.34, 31.33]]),
    # Morocco: Al Boraq High-Speed Rail (Tangier -> Kenitra -> Rabat -> Casablanca)
    (0, [[-5.79, 35.77], [-6.58, 34.26], [-6.84, 34.02], [-7.59, 33.59]]),
    # Kenya: Mombasa - Nairobi - Naivasha Standard Gauge Railway (SGR)
    (0, [[39.58, -4.00], [38.56, -3.40], [37.90, -2.69], [36.90, -1.35], [36.43, -0.72]]),
    # Ethiopia - Djibouti Electric Railway (Addis Ababa -> Adama -> Awash -> Dire Dawa -> Djibouti)
    (0, [[38.75, 8.95], [39.27, 8.54], [40.17, 8.99], [41.86, 9.60], [42.96, 11.15], [43.14, 11.58]]),
    # Indonesia: Whoosh High-Speed Rail (Jakarta Halim -> Karawang -> Padalarang -> Bandung Tegalluar)
    (0, [[106.89, -6.25], [107.29, -6.34], [107.49, -6.84], [107.72, -6.96]]),
    # Nepal: Janakpur - Jayanagar Cross-Border Railway
    (1, [[85.88, 26.73], [85.93, 26.73], [86.14, 26.59]]),
    # Afghanistan: Hairatan - Mazar-i-Sharif & Khaf - Herat Cross-Border Links
    (1, [[67.42, 37.22], [67.11, 36.71]]),
    (1, [[60.15, 34.57], [61.20, 34.34], [62.05, 34.35]]),
    # Nigeria: Lagos - Ibadan & Abuja - Kaduna Standard Gauge Railways
    (0, [[3.38, 6.47], [3.35, 7.15], [3.90, 7.38]]),
    (0, [[7.39, 9.07], [7.43, 10.48]]),
    # Puerto Rico: Tren Urbano (San Juan -> Bayamon)
    (2, [[-66.06, 18.44], [-66.07, 18.39], [-66.16, 18.40]]),
    # Israel: Tel Aviv - Jerusalem High-Speed Line (A1)
    (0, [[34.79, 32.07], [34.87, 32.00], [35.20, 31.79]]),
    # Taiwan: THSR High-Speed Rail (Nangang/Taipei -> Banqiao -> Taoyuan -> Hsinchu -> Miaoli -> Taichung -> Changhua -> Yunlin -> Chiayi -> Tainan -> Zuoying/Kaohsiung)
    (0, [
        [121.607, 25.053], [121.517, 25.048], [121.464, 25.014], [121.215, 25.013],
        [121.040, 24.808], [120.825, 24.605], [120.616, 24.112], [120.575, 23.874],
        [120.416, 23.736], [120.323, 23.459], [120.286, 22.925], [120.307, 22.687]
    ]),
    # Taiwan: TRA East Coast & South-Link Coastal Loop (Keelung -> Ruifang -> Yilan -> Su'ao -> Hualien -> Yuli -> Taitung -> Fangliao -> Pingtung -> Kaohsiung)
    (1, [
        [121.739, 25.132], [121.806, 25.109], [121.946, 25.019], [121.758, 24.754],
        [121.832, 24.608], [121.749, 24.307], [121.601, 23.993], [121.448, 23.749],
        [121.312, 23.332], [121.123, 22.793], [120.946, 22.444], [120.595, 22.368],
        [120.486, 22.669], [120.302, 22.639]
    ]),
]


def haversine_km(lon1, lat1, lon2, lat2):
    rlat1 = math.radians(lat1)
    rlat2 = math.radians(lat2)
    dlat = rlat2 - rlat1
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat * 0.5) ** 2 + math.cos(rlat1) * math.cos(rlat2) * math.sin(dlon * 0.5) ** 2
    return 2.0 * EARTH_RADIUS_KM * math.asin(min(1.0, math.sqrt(a)))


def approx_dist_km(lon1, lat1, lon2, lat2):
    cos_lat = math.cos(math.radians((lat1 + lat2) * 0.5))
    dx = (lon2 - lon1) * cos_lat * 111.32
    dy = (lat2 - lat1) * 110.574
    return math.hypot(dx, dy)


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


def douglas_peucker(pts, tol_km=0.30):
    n = len(pts)
    if n <= 2:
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


def polyline_length_km(pts):
    total = 0.0
    for i in range(len(pts) - 1):
        total += haversine_km(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])
    return total


def classify_track(props):
    sr = props.get("scalerank")
    if sr is None:
        sr = 8
    cat = props.get("category") or 0
    elec = props.get("electric") or 0
    mt = props.get("mult_track") or 0

    if sr <= 6:
        return 0
    if sr <= 8:
        if sr == 7 and elec == 1 and mt == 1 and cat == 1:
            return 0
        return 1
    return 2


def load_countries():
    path = os.path.join(RAW_DIR, "ne_50m_admin_0_countries.geojson")
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)

    countries = []
    country_polys = {}

    for idx, feat in enumerate(data["features"]):
        props = feat["properties"]
        geom = feat["geometry"]
        if not geom:
            continue
        iso = props.get("ISO_A2") or ""
        if iso == "-99" or not iso:
            iso = props.get("ISO_A2_EH") or props.get("ADM0_A3") or f"X{idx}"
        name_de = props.get("NAME_DE") or props.get("NAME") or iso
        name_en = props.get("NAME") or name_de
        if iso == "CN-TW" or name_en == "Taiwan":
            iso = "TW"
            name_de = "Taiwan"
            name_en = "Taiwan"
        continent = props.get("CONTINENT") or "Other"
        pop = int(props.get("POP_EST") or 0)

        polys = []
        gtype = geom["type"]
        if gtype == "Polygon":
            polys.append(geom["coordinates"])
        elif gtype == "MultiPolygon":
            polys.extend(geom["coordinates"])

        poly_boxes = []
        rings_export = []
        g_minx, g_miny, g_maxx, g_maxy = 180.0, 90.0, -180.0, -90.0
        for rings in polys:
            if not rings or len(rings[0]) < 3:
                continue
            outer = rings[0]
            xs = [p[0] for p in outer]
            ys = [p[1] for p in outer]
            b = (min(xs), min(ys), max(xs), max(ys))
            g_minx = min(g_minx, b[0])
            g_miny = min(g_miny, b[1])
            g_maxx = max(g_maxx, b[2])
            g_maxy = max(g_maxy, b[3])
            poly_boxes.append((b, rings))

            if len(outer) >= 4:
                hi_detail = iso in ("TW", "JP", "GB", "IE", "CH", "AT", "IT", "DE", "FR", "NL", "BE", "DK", "KR", "NZ", "GR", "HR", "NO", "SE", "ES", "PT")
                tol = 0.35 if hi_detail else 1.8
                simp = douglas_peucker([(p[0], p[1]) for p in outer], tol_km=tol)
                if len(simp) >= 4:
                    rings_export.append([[round(p[0], 3), round(p[1], 3)] for p in simp])

        if rings_export:
            country_polys[iso] = rings_export

        countries.append({
            "idx": len(countries),
            "iso": iso,
            "name_de": name_de,
            "name_en": name_en,
            "continent": continent,
            "pop": pop,
            "bbox": (g_minx, g_miny, g_maxx, g_maxy),
            "polys": poly_boxes,
            "fern_km": 0.0,
            "regio_km": 0.0,
            "nah_km": 0.0,
            "est_km": 0.0,
            "segments": 0,
            "centroid_sum_lon": 0.0,
            "centroid_sum_lat": 0.0,
            "centroid_weight": 0.0,
        })

    grid = defaultdict(list)
    for c in countries:
        minx, miny, maxx, maxy = c["bbox"]
        gx0 = int(math.floor((minx + 180.0) / 5.0))
        gx1 = int(math.floor((maxx + 180.0) / 5.0))
        gy0 = int(math.floor((miny + 90.0) / 5.0))
        gy1 = int(math.floor((maxy + 90.0) / 5.0))
        for gx in range(gx0, gx1 + 1):
            for gy in range(gy0, gy1 + 1):
                grid[(gx, gy)].append(c["idx"])

    return countries, grid, country_polys


def point_in_ring(lon, lat, ring):
    inside = False
    n = len(ring)
    j = n - 1
    for i in range(n):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        if ((yi > lat) != (yj > lat)) and (lon < (xj - xi) * (lat - yi) / (yj - yi + 1e-15) + xi):
            inside = not inside
        j = i
    return inside


def find_country(lon, lat, countries, grid):
    gx = int(math.floor((lon + 180.0) / 5.0))
    gy = int(math.floor((lat + 90.0) / 5.0))
    cands = grid.get((gx, gy))
    if not cands:
        return -1
    for ci in cands:
        c = countries[ci]
        b = c["bbox"]
        if lon < b[0] or lon > b[2] or lat < b[1] or lat > b[3]:
            continue
        for pb, rings in c["polys"]:
            if lon < pb[0] or lon > pb[2] or lat < pb[1] or lat > pb[3]:
                continue
            if point_in_ring(lon, lat, rings[0]):
                in_hole = False
                for h in rings[1:]:
                    if point_in_ring(lon, lat, h):
                        in_hole = True
                        break
                if not in_hole:
                    return ci
    return -1


def merge_parallel_tracks(tracks):
    tracks.sort(key=lambda t: (t["cls"], -t["len_km"]))

    cell_deg = 0.006
    occupied = defaultdict(list)
    kept = []
    merged_count = 0

    for t in tracks:
        pts = t["pts"]
        n = len(pts)
        if n < 2:
            continue

        sample_total = 0
        sample_dup = 0
        new_samples = []

        for i in range(n - 1):
            x1, y1 = pts[i]
            x2, y2 = pts[i + 1]
            seg_km = approx_dist_km(x1, y1, x2, y2)
            steps = max(1, int(seg_km / 0.8))
            ang = math.atan2(y2 - y1, (x2 - x1) * math.cos(math.radians((y1 + y2) * 0.5))) % math.pi
            for s in range(steps):
                frac = (s + 0.5) / steps
                mx = x1 + (x2 - x1) * frac
                my = y1 + (y2 - y1) * frac
                gx = int(math.floor(mx / cell_deg))
                gy = int(math.floor(my / cell_deg))
                sample_total += 1

                is_dup = False
                for dx in (-1, 0, 1):
                    if is_dup:
                        break
                    for dy in (-1, 0, 1):
                        for ox, oy, oang in occupied.get((gx + dx, gy + dy), ()):
                            if approx_dist_km(mx, my, ox, oy) < 0.45:
                                diff = abs(ang - oang)
                                if diff > math.pi * 0.5:
                                    diff = math.pi - diff
                                if diff < 0.44:
                                    is_dup = True
                                    break
                        if is_dup:
                            break
                if is_dup:
                    sample_dup += 1
                else:
                    new_samples.append((gx, gy, mx, my, ang))

        if sample_total > 0 and (sample_dup / sample_total) >= 0.72:
            merged_count += 1
            continue

        kept.append(t)
        for gx, gy, mx, my, ang in new_samples:
            occupied[(gx, gy)].append((mx, my, ang))

    return kept, merged_count


def build_routing_graph_and_bridges(tracks):
    snap_deg = 0.015
    node_grid = {}
    nodes = []

    def get_or_add_node(lon, lat):
        gx = int(round(lon / snap_deg))
        gy = int(round(lat / snap_deg))
        best_id = -1
        best_d = 1.6
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                nid = node_grid.get((gx + dx, gy + dy))
                if nid is not None:
                    d = approx_dist_km(lon, lat, nodes[nid][0], nodes[nid][1])
                    if d < best_d:
                        best_d = d
                        best_id = nid
        if best_id != -1:
            return best_id
        nid = len(nodes)
        nodes.append([lon, lat])
        node_grid[(gx, gy)] = nid
        return nid

    edges = []
    for t in tracks:
        pts = t["pts"]
        u = get_or_add_node(pts[0][0], pts[0][1])
        acc_km = 0.0
        for i in range(1, len(pts)):
            seg = haversine_km(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1])
            acc_km += seg
            is_last = (i == len(pts) - 1)
            if is_last or acc_km >= 45.0:
                v = get_or_add_node(pts[i][0], pts[i][1])
                if u != v and acc_km > 0.1:
                    edges.append((u, v, acc_km, t["cls"], 0))
                    u = v
                acc_km = 0.0

    parent = list(range(len(nodes)))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            return True
        return False

    for u, v, _, _, _ in edges:
        union(u, v)

    coarse_deg = 0.25
    coarse_grid = defaultdict(list)
    for nid, (lon, lat) in enumerate(nodes):
        coarse_grid[(int(math.floor(lon / coarse_deg)), int(math.floor(lat / coarse_deg)))].append(nid)

    bridge_tracks = []
    bridge_pairs = set()

    for nid, (lon, lat) in enumerate(nodes):
        gx = int(math.floor(lon / coarse_deg))
        gy = int(math.floor(lat / coarse_deg))
        best_other = -1
        best_d = 22.0
        r_nid = find(nid)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for oid in coarse_grid.get((gx + dx, gy + dy), ()):
                    if oid <= nid or find(oid) == r_nid:
                        continue
                    d = haversine_km(lon, lat, nodes[oid][0], nodes[oid][1])
                    if d < best_d:
                        best_d = d
                        best_other = oid
        if best_other != -1:
            pair = (min(nid, best_other), max(nid, best_other))
            if pair not in bridge_pairs:
                bridge_pairs.add(pair)
                union(nid, best_other)
                edges.append((nid, best_other, best_d, 1, 1))
                bridge_tracks.append({
                    "pts": [tuple(nodes[nid]), tuple(nodes[best_other])],
                    "cls": 3,
                    "len_km": best_d,
                    "estimated": True,
                })

    famous_links = [
        (1.15, 51.10, 1.85, 50.93),     # Eurotunnel
        (12.57, 55.67, 13.00, 55.60),   # Öresund
        (15.55, 38.19, 15.64, 38.22),   # Messina
        (140.42, 41.25, 140.45, 41.45), # Seikan Tunnel
        (28.97, 41.01, 29.02, 41.00),   # Marmaray Bosporus
        (130.95, 33.95, 130.90, 33.90), # Kanmon Tunnel
        (133.80, 34.45, 133.82, 34.30), # Seto Ohashi
        (10.80, 55.34, 11.12, 55.33),   # Great Belt
        (103.77, 1.45, 103.76, 1.47),   # Singapore - Johor Bahru
    ]

    def nearest_node(lon, lat, max_km=55.0):
        gx = int(math.floor(lon / coarse_deg))
        gy = int(math.floor(lat / coarse_deg))
        best_id = -1
        best_d = max_km
        for dx in (-2, -1, 0, 1, 2):
            for dy in (-2, -1, 0, 1, 2):
                for nid in coarse_grid.get((gx + dx, gy + dy), ()):
                    d = haversine_km(lon, lat, nodes[nid][0], nodes[nid][1])
                    if d < best_d:
                        best_d = d
                        best_id = nid
        return best_id

    for lon1, lat1, lon2, lat2 in famous_links:
        u = nearest_node(lon1, lat1)
        v = nearest_node(lon2, lat2)
        if u != -1 and v != -1 and u != v and find(u) != find(v):
            d = haversine_km(nodes[u][0], nodes[u][1], nodes[v][0], nodes[v][1])
            union(u, v)
            edges.append((u, v, d, 0, 1))
            bridge_tracks.append({
                "pts": [tuple(nodes[u]), tuple(nodes[v])],
                "cls": 3,
                "len_km": d,
                "estimated": True,
            })

    edge_map = {}
    for u, v, d, cls, est in edges:
        a, b = (u, v) if u < v else (v, u)
        prev = edge_map.get((a, b))
        if prev is None or (cls < prev[1]) or (cls == prev[1] and d < prev[0]):
            edge_map[(a, b)] = (d, cls, est)

    clean_edges = [(a, b, v[0], v[1], v[2]) for (a, b), v in edge_map.items()]
    return nodes, clean_edges, bridge_tracks, coarse_grid, coarse_deg


def select_stations(nodes, coarse_grid, coarse_deg):
    path = os.path.join(RAW_DIR, "ne_10m_populated_places_simple.geojson")
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)

    feats = data["features"]
    feats.sort(key=lambda ft: (ft["properties"].get("pop_max") or 0), reverse=True)

    stations = []
    seen_names = set()
    used_cells = set()

    for ft in feats:
        props = ft["properties"]
        name = props.get("name") or ""
        if not name or name in seen_names:
            continue
        lon, lat = ft["geometry"]["coordinates"][:2]
        pop = int(props.get("pop_max") or 0)
        sr = props.get("scalerank")
        if sr is None:
            sr = 10

        if pop < 160000 and sr > 5:
            continue

        gx = int(math.floor(lon / coarse_deg))
        gy = int(math.floor(lat / coarse_deg))
        best_nid = -1
        best_d = 32.0
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for nid in coarse_grid.get((gx + dx, gy + dy), ()):
                    d = haversine_km(lon, lat, nodes[nid][0], nodes[nid][1])
                    if d < best_d:
                        best_d = d
                        best_nid = nid

        if best_nid == -1:
            continue

        cell = (int(round(lon * 2.0)), int(round(lat * 2.0)))
        if cell in used_cells and pop < 1500000:
            continue
        used_cells.add(cell)
        seen_names.add(name)

        stations.append({
            "name": name,
            "country": props.get("adm0name") or "",
            "iso": props.get("iso_a2") or "",
            "lon": round(lon, 3),
            "lat": round(lat, 3),
            "pop": pop,
            "node": best_nid,
        })
        if len(stations) >= 550:
            break

    return stations


def pack_binary_tracks(tracks, out_path):
    buf = bytearray()
    total_pts = sum(len(t["pts"]) for t in tracks)
    buf.extend(struct.pack("<4sHIIf", b"TWRL", 1, len(tracks), total_pts, QUANT_SCALE))

    for t in tracks:
        pts = t["pts"]
        qpts = []
        for lon, lat in pts:
            qlon = int(round(lon * QUANT_SCALE))
            qlat = int(round(lat * QUANT_SCALE))
            if not qpts or qpts[-1][0] != qlon or qpts[-1][1] != qlat:
                qpts.append((qlon, qlat))
        if len(qpts) < 2:
            continue
        if len(qpts) > 65535:
            qpts = qpts[:65535]

        buf.extend(struct.pack("<BHii", t["cls"], len(qpts), qpts[0][0], qpts[0][1]))
        prev_lon, prev_lat = qpts[0]
        for qlon, qlat in qpts[1:]:
            dlon = max(-32767, min(32767, qlon - prev_lon))
            dlat = max(-32767, min(32767, qlat - prev_lat))
            buf.extend(struct.pack("<hh", dlon, dlat))
            prev_lon += dlon
            prev_lat += dlat

    with open(out_path, "wb") as f:
        f.write(buf)
    gz_path = out_path + ".gz"
    with gzip.open(gz_path, "wb", compresslevel=9) as f:
        f.write(buf)
    return len(buf), os.path.getsize(gz_path)


def pack_binary_graph(nodes, edges, out_path):
    buf = bytearray()
    buf.extend(struct.pack("<4sIIf", b"TWGR", len(nodes), len(edges), QUANT_SCALE))

    for lon, lat in nodes:
        qlon = int(round(lon * QUANT_SCALE))
        qlat = int(round(lat * QUANT_SCALE))
        buf.extend(struct.pack("<ii", qlon, qlat))

    for u, v, d_km, cls, est in edges:
        dist_100m = max(1, min(65535, int(round(d_km * 10.0))))
        flags = (cls & 0x3) | ((est & 0x1) << 2)
        buf.extend(struct.pack("<IIHB", u, v, dist_100m, flags))

    with open(out_path, "wb") as f:
        f.write(buf)
    gz_path = out_path + ".gz"
    with gzip.open(gz_path, "wb", compresslevel=9) as f:
        f.write(buf)
    return len(buf), os.path.getsize(gz_path)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    raw_global = os.path.join(RAW_DIR, "ne_10m_railroads.geojson")
    raw_na = os.path.join(RAW_DIR, "ne_10m_railroads_north_america.geojson")
    raw_size = os.path.getsize(raw_global) + (os.path.getsize(raw_na) if os.path.exists(raw_na) else 0)

    print("1. Loading Natural Earth 50m countries & polygons...")
    countries, country_grid, country_polys = load_countries()
    print(f"   Loaded {len(countries)} countries ({len(country_polys)} polygons).")

    print("2. Loading Global + North America railroads + modern 2018-2025 corridors...")
    raw_tracks = []
    raw_pts_total = 0
    simp_pts_total = 0
    filtered_out = 0

    source_files = [raw_global]
    if os.path.exists(raw_na):
        source_files.append(raw_na)

    for src in source_files:
        with open(src, "r", encoding="utf-8") as f:
            rail_data = json.load(f)
        for feat in rail_data["features"]:
            geom = feat.get("geometry")
            if not geom:
                continue
            props = feat.get("properties") or {}
            cls = classify_track(props)
            gtype = geom["type"]
            lines = [geom["coordinates"]] if gtype == "LineString" else (geom["coordinates"] if gtype == "MultiLineString" else [])

            for coords in lines:
                if len(coords) < 2:
                    continue
                raw_pts_total += len(coords)
                pts = [(c[0], c[1]) for c in coords]
                length_km = polyline_length_km(pts)
                if length_km < 0.6:
                    filtered_out += 1
                    continue
                simp = douglas_peucker(pts, tol_km=0.30)
                if len(simp) < 2:
                    continue
                simp_pts_total += len(simp)
                raw_tracks.append({
                    "pts": simp,
                    "cls": cls,
                    "len_km": polyline_length_km(simp),
                    "estimated": False,
                })

    # Add verified modern national corridors (Laos, UAE, Qatar, Singapore, Saudi HSR, Morocco HSR, Kenya SGR, etc.)
    for cls, coords in MODERN_RAIL_CORRIDORS:
        pts = [(c[0], c[1]) for c in coords]
        simp_pts_total += len(pts)
        raw_tracks.append({
            "pts": pts,
            "cls": cls,
            "len_km": polyline_length_km(pts),
            "estimated": False,
        })

    print(f"   Features kept before parallel merge: {len(raw_tracks)} (filtered stubs: {filtered_out})")

    print("3. Merging parallel tracks within ~450m...")
    tracks, merged_count = merge_parallel_tracks(raw_tracks)
    print(f"   Merged {merged_count:,} parallel/duplicate corridors -> {len(tracks):,} clean tracks.")

    print("4. Building routing graph & estimating missing gaps...")
    nodes, edges, bridge_tracks, coarse_grid, coarse_deg = build_routing_graph_and_bridges(tracks)
    print(f"   Graph: {len(nodes):,} nodes, {len(edges):,} edges ({len(bridge_tracks):,} bridges).")

    all_tracks = tracks + bridge_tracks

    print("5. Computing per-country track lengths...")
    global_stats = {"fern_km": 0.0, "regio_km": 0.0, "nah_km": 0.0, "est_km": 0.0, "total_km": 0.0}
    for t in all_tracks:
        pts = t["pts"]
        mid = pts[len(pts) // 2]
        ci = find_country(mid[0], mid[1], countries, country_grid)
        d = t["len_km"]
        cls = t["cls"]
        if cls == 0:
            global_stats["fern_km"] += d
        elif cls == 1:
            global_stats["regio_km"] += d
        elif cls == 2:
            global_stats["nah_km"] += d
        else:
            global_stats["est_km"] += d
        global_stats["total_km"] += d

        if ci != -1:
            c = countries[ci]
            if cls == 0:
                c["fern_km"] += d
            elif cls == 1:
                c["regio_km"] += d
            elif cls == 2:
                c["nah_km"] += d
            else:
                c["est_km"] += d
            c["segments"] += 1
            c["centroid_sum_lon"] += mid[0] * d
            c["centroid_sum_lat"] += mid[1] * d
            c["centroid_weight"] += d

    country_stats = []
    for c in countries:
        tot = c["fern_km"] + c["regio_km"] + c["nah_km"] + c["est_km"]
        if tot < 1.0:
            continue
        w = max(1e-6, c["centroid_weight"])
        country_stats.append({
            "iso": c["iso"],
            "name_de": c["name_de"],
            "name_en": c["name_en"],
            "continent": c["continent"],
            "pop": c["pop"],
            "fern_km": round(c["fern_km"], 1),
            "regio_km": round(c["regio_km"], 1),
            "nah_km": round(c["nah_km"], 1),
            "est_km": round(c["est_km"], 1),
            "total_km": round(tot, 1),
            "lon": round(c["centroid_sum_lon"] / w, 2),
            "lat": round(c["centroid_sum_lat"] / w, 2),
        })
    country_stats.sort(key=lambda x: x["total_km"], reverse=True)
    print(f"   Countries with rail network: {len(country_stats)}")

    print("6. Selecting major stations...")
    stations = select_stations(nodes, coarse_grid, coarse_deg)
    print(f"   Selected {len(stations)} major stations.")

    print("7. Packing binary files...")
    rail_raw_b, rail_gz_b = pack_binary_tracks(all_tracks, os.path.join(OUT_DIR, "world_rail.bin"))
    graph_raw_b, graph_gz_b = pack_binary_graph(nodes, edges, os.path.join(OUT_DIR, "world_graph.bin"))

    meta = {
        "pipeline": {
            "raw_geojson_bytes": raw_size,
            "rail_bin_bytes": rail_raw_b,
            "rail_bin_gz_bytes": rail_gz_b,
            "graph_bin_bytes": graph_raw_b,
            "graph_bin_gz_bytes": graph_gz_b,
            "compression_ratio_pct": round(100.0 * (1.0 - (rail_raw_b + graph_raw_b) / raw_size), 2),
            "gzip_compression_ratio_pct": round(100.0 * (1.0 - (rail_gz_b + graph_gz_b) / raw_size), 2),
            "tolerance_m": 300,
            "parallel_merged": merged_count,
            "estimated_bridges": len(bridge_tracks),
            "raw_points": raw_pts_total,
            "simplified_points": sum(len(t["pts"]) for t in all_tracks),
            "track_count": len(all_tracks),
            "graph_nodes": len(nodes),
            "graph_edges": len(edges),
        },
        "global": {k: round(v, 1) for k, v in global_stats.items()},
        "countries": country_stats,
        "stations": stations,
        "countryPolys": country_polys,
    }

    with open(os.path.join(OUT_DIR, "world_meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, separators=(",", ":"), ensure_ascii=False)

    print(f"DONE! Total km: {global_stats['total_km']:,.1f} km | Countries: {len(country_stats)} | Gzip ratio: {meta['pipeline']['gzip_compression_ratio_pct']}%")


if __name__ == "__main__":
    main()
