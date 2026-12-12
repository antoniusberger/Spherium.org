/**
 * TrainWorld — A* Fastest-Time Rail Routing Engine
 * Optimizes travel time across Fernverkehr (185 km/h), Regionalverkehr (95 km/h),
 * Nahverkehr (55 km/h), and estimated gap bridges (80 km/h).
 */
window.TrainWorld = window.TrainWorld || {};

(function (TW) {
  const SPEED_KMH = {
    0: 185.0, // Fernverkehr / High-Speed / IC
    1: 95.0,  // Regionalverkehr / RE / RB
    2: 55.0   // Nahverkehr / S-Bahn / Vorort
  };
  const EST_SPEED_KMH = 80.0;
  const MAX_SPEED_KMH = 200.0; // Admissible A* heuristic bound
  const EARTH_R = 6371.0088;

  function haversineKm(lon1, lat1, lon2, lat2) {
    const r1 = lat1 * Math.PI / 180;
    const r2 = lat2 * Math.PI / 180;
    const dLat = r2 - r1;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat * 0.5) ** 2 + Math.cos(r1) * Math.cos(r2) * Math.sin(dLon * 0.5) ** 2;
    return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  // Binary Min-Heap for blazing-fast A*
  class MinHeap {
    constructor() { this.a = []; }
    get size() { return this.a.length; }
    push(node, f) {
      const a = this.a;
      let i = a.length;
      a.push({ node, f });
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (a[p].f <= a[i].f) break;
        const tmp = a[p]; a[p] = a[i]; a[i] = tmp;
        i = p;
      }
    }
    pop() {
      const a = this.a;
      const top = a[0];
      const last = a.pop();
      if (a.length > 0) {
        a[0] = last;
        let i = 0;
        const n = a.length;
        while (true) {
          let l = (i << 1) + 1, r = l + 1, s = i;
          if (l < n && a[l].f < a[s].f) s = l;
          if (r < n && a[r].f < a[s].f) s = r;
          if (s === i) break;
          const tmp = a[i]; a[i] = a[s]; a[s] = tmp;
          i = s;
        }
      }
      return top;
    }
  }

  TW.computeConnectedComponents = function (graph) {
    const { nodeCount, adj } = graph;
    const comp = new Int32Array(nodeCount);
    comp.fill(-1);
    let cid = 0;
    const stack = [];
    for (let i = 0; i < nodeCount; i++) {
      if (comp[i] !== -1) continue;
      comp[i] = cid;
      stack.push(i);
      while (stack.length > 0) {
        const u = stack.pop();
        const edges = adj[u];
        for (let k = 0; k < edges.length; k++) {
          const v = edges[k].to;
          if (comp[v] === -1) {
            comp[v] = cid;
            stack.push(v);
          }
        }
      }
      cid++;
    }
    return comp;
  };

  TW.findNearestGraphNode = function (graph, lon, lat, maxKm = 250) {
    const { nodeCount, nodeLon, nodeLat } = graph;
    let bestId = -1;
    let bestD = maxKm;
    for (let i = 0; i < nodeCount; i++) {
      // Quick bounding box filter
      if (Math.abs(nodeLat[i] - lat) > 3.5) continue;
      let dLon = Math.abs(nodeLon[i] - lon);
      if (dLon > 180) dLon = 360 - dLon;
      if (dLon > 5.0) continue;
      const d = haversineKm(lon, lat, nodeLon[i], nodeLat[i]);
      if (d < bestD) {
        bestD = d;
        bestId = i;
      }
    }
    return { nodeId: bestId, distKm: bestD };
  };

  TW.findFastestRoute = function (graph, startNode, goalNode) {
    if (startNode < 0 || goalNode < 0) return null;
    if (startNode === goalNode) {
      return {
        pathLonLat: [[graph.nodeLon[startNode], graph.nodeLat[startNode]]],
        totalKm: 0,
        totalHours: 0,
        breakdown: { fern: 0, regio: 0, nah: 0, est: 0 }
      };
    }

    const { nodeCount, nodeLon, nodeLat, adj } = graph;
    const goalLon = nodeLon[goalNode];
    const goalLat = nodeLat[goalNode];

    const gScore = new Float32Array(nodeCount);
    gScore.fill(Infinity);
    const prevNode = new Int32Array(nodeCount);
    prevNode.fill(-1);
    const prevEdgeCls = new Uint8Array(nodeCount);
    const prevEdgeEst = new Uint8Array(nodeCount);
    const prevEdgeDist = new Float32Array(nodeCount);
    const closed = new Uint8Array(nodeCount);

    const heap = new MinHeap();
    gScore[startNode] = 0;
    heap.push(startNode, haversineKm(nodeLon[startNode], nodeLat[startNode], goalLon, goalLat) / MAX_SPEED_KMH);

    let found = false;
    while (heap.size > 0) {
      const { node: u } = heap.pop();
      if (u === goalNode) {
        found = true;
        break;
      }
      if (closed[u]) continue;
      closed[u] = 1;

      const edges = adj[u];
      const gu = gScore[u];
      for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        const v = e.to;
        if (closed[v]) continue;

        const spd = e.est ? EST_SPEED_KMH : (SPEED_KMH[e.cls] || 95.0);
        const penalty = e.est ? 0.12 : 0.0;
        const ng = gu + (e.dist / spd) + penalty;

        if (ng < gScore[v]) {
          gScore[v] = ng;
          prevNode[v] = u;
          prevEdgeCls[v] = e.cls;
          prevEdgeEst[v] = e.est;
          prevEdgeDist[v] = e.dist;
          const h = haversineKm(nodeLon[v], nodeLat[v], goalLon, goalLat) / MAX_SPEED_KMH;
          heap.push(v, ng + h);
        }
      }
    }

    if (!found) return null;

    // Reconstruct path
    const pathLonLat = [];
    const breakdown = { fern: 0, regio: 0, nah: 0, est: 0 };
    let totalKm = 0;
    let cur = goalNode;
    while (cur !== -1) {
      pathLonLat.push([nodeLon[cur], nodeLat[cur]]);
      if (prevNode[cur] !== -1) {
        const d = prevEdgeDist[cur];
        totalKm += d;
        if (prevEdgeEst[cur]) breakdown.est += d;
        else if (prevEdgeCls[cur] === 0) breakdown.fern += d;
        else if (prevEdgeCls[cur] === 1) breakdown.regio += d;
        else breakdown.nah += d;
      }
      cur = prevNode[cur];
    }
    pathLonLat.reverse();

    return {
      pathLonLat,
      totalKm,
      totalHours: gScore[goalNode],
      breakdown
    };
  };
})(window.TrainWorld);
