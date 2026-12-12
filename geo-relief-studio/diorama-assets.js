/* ============================================================================
 * Geo-Relief Studio · diorama-assets.js
 * Datengetriebener Asset-Pool (assets.json + GLTFLoader + lokaler Ordner-Import),
 * Auto-Normalisierung (Box3 -> Y=0), Farb-Sampler (Material/Vertex/UV-Textur)
 * & kuratierte prozedurale Chunky-Low-Poly-Fallback-Bibliothek
 * ============================================================================ */
(function (global) {
  'use strict';

  const BUILTIN_MANIFEST = [
    {
      id: 'whale_humpback', name: 'Buckelwal', file: './assets/animals/whale.glb',
      proceduralType: 'whale_humpback', role: 'hero', poseProfile: 'marine_breach',
      regions: ['arctic', 'coastal', 'oceanic', 'NO', 'SJ', 'IS', 'JP'],
      latRange: [-75, 82], altRangeM: [-5000, 0], surface: 'water', maxSlopeDeg: 90,
      targetHeightMm: [15, 22], footprintRadiusMm: 13, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0.45, bendStrength: 0.36
    },
    {
      id: 'fish_koi', name: 'Fischschwarm', file: './assets/animals/fish.glb',
      proceduralType: 'fish_koi', role: 'accent', poseProfile: 'marine_school',
      regions: ['coastal', 'tropical', 'temperate', 'JP'],
      latRange: [-55, 65], altRangeM: [-4000, 0], surface: 'water', maxSlopeDeg: 90,
      targetHeightMm: [4.5, 6.5], footprintRadiusMm: 5.5, embedDepthMm: 0.5,
      forwardAxis: '+z', sinkRatio: 0.35, bendStrength: 0.28
    },
    {
      id: 'lighthouse', name: 'Leuchtturm', file: './assets/landmarks/lighthouse.glb',
      proceduralType: 'lighthouse', role: 'hero', poseProfile: 'land_grounded',
      regions: ['coastal', 'arctic', 'temperate', 'NO', 'IS', 'JP'],
      latRange: [-65, 78], altRangeM: [0, 220], surface: 'coast', maxSlopeDeg: 32,
      targetHeightMm: [14, 19], footprintRadiusMm: 7.5, embedDepthMm: 0.7,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'alpine_cabin', name: 'Berghütte', file: './assets/landmarks/cabin.glb',
      proceduralType: 'alpine_cabin', role: 'hero', poseProfile: 'land_grounded',
      regions: ['alpine', 'temperate', 'DE', 'AT', 'CH', 'IT', 'FR'],
      latRange: [25, 68], altRangeM: [150, 2400], surface: 'land', maxSlopeDeg: 24,
      targetHeightMm: [8, 11.5], footprintRadiusMm: 7.0, embedDepthMm: 0.7,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'deer_elk', name: 'Hirsch / Steinbock', file: './assets/animals/deer.glb',
      proceduralType: 'deer_elk', role: 'hero', poseProfile: 'land_grounded',
      regions: ['alpine', 'temperate', 'coastal'],
      latRange: [-50, 68], altRangeM: [20, 2600], surface: 'land', maxSlopeDeg: 28,
      targetHeightMm: [9, 13], footprintRadiusMm: 6.5, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'polar_bear', name: 'Eisbär', file: './assets/animals/polar_bear.glb',
      proceduralType: 'polar_bear', role: 'hero', poseProfile: 'land_grounded',
      regions: ['arctic', 'SJ', 'GL', 'NO'],
      latRange: [60, 85], altRangeM: [0, 1200], surface: 'land', maxSlopeDeg: 26,
      targetHeightMm: [9, 13], footprintRadiusMm: 7.0, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'elephant_africa', name: 'Elefant', file: './assets/animals/elephant.glb',
      proceduralType: 'elephant_africa', role: 'hero', poseProfile: 'land_grounded',
      regions: ['africa_savanna'],
      latRange: [-35, 18], altRangeM: [0, 2600], surface: 'land', maxSlopeDeg: 24,
      targetHeightMm: [10.5, 14.5], footprintRadiusMm: 8.5, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'giraffe_africa', name: 'Giraffe', file: './assets/animals/giraffe.glb',
      proceduralType: 'giraffe_africa', role: 'hero', poseProfile: 'land_grounded',
      regions: ['africa_savanna'],
      latRange: [-32, 16], altRangeM: [0, 2400], surface: 'land', maxSlopeDeg: 24,
      targetHeightMm: [13.5, 18.0], footprintRadiusMm: 7.0, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'acacia_tree', name: 'Schirmakazie', file: './assets/flora/acacia.glb',
      proceduralType: 'acacia_tree', role: 'flora', poseProfile: 'land_grounded',
      regions: ['africa_savanna', 'oceania'],
      latRange: [-36, 20], altRangeM: [0, 2400], surface: 'land', maxSlopeDeg: 32,
      targetHeightMm: [7.5, 12.0], footprintRadiusMm: 5.2, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'camel_desert', name: 'Kamel', file: './assets/animals/camel.glb',
      proceduralType: 'camel_desert', role: 'hero', poseProfile: 'land_grounded',
      regions: ['desert_mena'],
      latRange: [10, 42], altRangeM: [0, 2000], surface: 'land', maxSlopeDeg: 26,
      targetHeightMm: [9.5, 13.5], footprintRadiusMm: 7.0, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'kangaroo_aus', name: 'Känguru', file: './assets/animals/kangaroo.glb',
      proceduralType: 'kangaroo_aus', role: 'hero', poseProfile: 'land_grounded',
      regions: ['oceania'],
      latRange: [-44, -10], altRangeM: [0, 2000], surface: 'land', maxSlopeDeg: 28,
      targetHeightMm: [9.5, 13.5], footprintRadiusMm: 6.5, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'panda_asia', name: 'Panda', file: './assets/animals/panda.glb',
      proceduralType: 'panda_asia', role: 'hero', poseProfile: 'land_grounded',
      regions: ['east_asia'],
      latRange: [18, 46], altRangeM: [0, 3200], surface: 'land', maxSlopeDeg: 26,
      targetHeightMm: [8.5, 12.0], footprintRadiusMm: 6.5, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'pagoda_temple', name: 'Pagode', file: './assets/landmarks/pagoda.glb',
      proceduralType: 'pagoda_temple', role: 'hero', poseProfile: 'land_grounded',
      regions: ['east_asia'],
      latRange: [18, 48], altRangeM: [0, 2600], surface: 'land', maxSlopeDeg: 24,
      targetHeightMm: [12.0, 16.5], footprintRadiusMm: 8.0, embedDepthMm: 0.7,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'llama_andes', name: 'Lama / Alpaka', file: './assets/animals/llama.glb',
      proceduralType: 'llama_andes', role: 'hero', poseProfile: 'land_grounded',
      regions: ['south_america'],
      latRange: [-54, 12], altRangeM: [0, 4800], surface: 'land', maxSlopeDeg: 30,
      targetHeightMm: [9.0, 13.0], footprintRadiusMm: 6.5, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'penguin_south', name: 'Pinguin', file: './assets/animals/penguin.glb',
      proceduralType: 'penguin_south', role: 'hero', poseProfile: 'land_grounded',
      regions: ['antarctic'],
      latRange: [-85, -34], altRangeM: [0, 1200], surface: 'land', maxSlopeDeg: 30,
      targetHeightMm: [7.5, 10.5], footprintRadiusMm: 5.5, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'pine_tree', name: 'Nadelbaum', file: './assets/flora/pine.glb',
      proceduralType: 'pine_tree', role: 'flora', poseProfile: 'land_grounded',
      regions: ['alpine', 'temperate', 'coastal', 'arctic'],
      latRange: [-60, 70], altRangeM: [0, 2300], surface: 'land', maxSlopeDeg: 36,
      targetHeightMm: [7.5, 13.5], footprintRadiusMm: 4.2, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'broadleaf_tree', name: 'Laubbaum', file: './assets/flora/broadleaf.glb',
      proceduralType: 'broadleaf_tree', role: 'flora', poseProfile: 'land_grounded',
      regions: ['temperate', 'coastal'],
      latRange: [-48, 58], altRangeM: [0, 1400], surface: 'land', maxSlopeDeg: 30,
      targetHeightMm: [7.0, 12.0], footprintRadiusMm: 4.6, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'palm_tree', name: 'Palme', file: './assets/flora/palm.glb',
      proceduralType: 'palm_tree', role: 'flora', poseProfile: 'land_grounded',
      regions: ['tropical', 'desert'],
      latRange: [-30, 30], altRangeM: [0, 900], surface: 'land', maxSlopeDeg: 30,
      targetHeightMm: [9.0, 14.5], footprintRadiusMm: 4.8, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'cactus_saguaro', name: 'Kaktus', file: './assets/flora/cactus.glb',
      proceduralType: 'cactus_saguaro', role: 'flora', poseProfile: 'land_grounded',
      regions: ['desert_americas'],
      latRange: [-36, 38], altRangeM: [0, 1800], surface: 'land', maxSlopeDeg: 28,
      targetHeightMm: [7.5, 12.0], footprintRadiusMm: 4.0, embedDepthMm: 0.6,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'boulder_rock', name: 'Findling', file: './assets/props/boulder.glb',
      proceduralType: 'boulder_rock', role: 'prop', poseProfile: 'land_grounded',
      regions: ['arctic', 'alpine', 'temperate', 'coastal', 'tropical', 'desert'],
      latRange: [-85, 85], altRangeM: [-5, 9000], surface: 'land', maxSlopeDeg: 48,
      targetHeightMm: [3.5, 7.5], footprintRadiusMm: 4.5, embedDepthMm: 0.8,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'cloud_cluster', name: 'Wolken-Cluster', file: './assets/sky/cloud.glb',
      proceduralType: 'cloud_cluster', role: 'sky', poseProfile: 'cloud_hug',
      regions: ['arctic', 'alpine', 'temperate', 'coastal', 'tropical'],
      latRange: [-85, 85], altRangeM: [0, 9000], surface: 'sky', maxSlopeDeg: 90,
      targetHeightMm: [7.5, 11.5], footprintRadiusMm: 10.0, embedDepthMm: 0.8,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    },
    {
      id: 'seabird', name: 'Seevogel', file: './assets/sky/bird.glb',
      proceduralType: 'seabird', role: 'sky', poseProfile: 'sky_pin',
      regions: ['arctic', 'alpine', 'temperate', 'coastal', 'tropical'],
      latRange: [-85, 85], altRangeM: [0, 9000], surface: 'sky', maxSlopeDeg: 90,
      targetHeightMm: [4.2, 6.2], footprintRadiusMm: 5.5, embedDepthMm: 0.5,
      forwardAxis: '+z', sinkRatio: 0, bendStrength: 0
    }
  ];

  // =========================================================================
  // 1. HILFSFUNKTIONEN FÜR PROZEDURALE CHUNKY-LOW-POLY-GEOMETRIEN (Y-UP, H=1)
  // =========================================================================
  function makePart(geo, colorHex, tx = 0, ty = 0, tz = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, THREE) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const mat = new THREE.Matrix4().compose(
      new THREE.Vector3(tx, ty, tz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      new THREE.Vector3(sx, sy, sz)
    );
    g.applyMatrix4(mat);
    g.computeVertexNormals();
    if (geo.dispose) geo.dispose();
    return { geometry: g, colorHex };
  }

  function normalizePartsToUnitHeight(parts, forwardAxis, THREE) {
    // 1. Optionales Ausrichten auf +Z als Vorwärtsachse
    let rotY = 0;
    if (forwardAxis === '-z') rotY = Math.PI;
    else if (forwardAxis === '+x') rotY = -Math.PI * 0.5;
    else if (forwardAxis === '-x') rotY = Math.PI * 0.5;

    if (rotY !== 0) {
      const mRot = new THREE.Matrix4().makeRotationY(rotY);
      for (const p of parts) p.geometry.applyMatrix4(mRot);
    }

    // 2. Exakte Gesamt-BoundingBox vermessen
    const box = new THREE.Box3();
    const tmpBox = new THREE.Box3();
    for (const p of parts) {
      p.geometry.computeBoundingBox();
      tmpBox.copy(p.geometry.boundingBox);
      box.union(tmpBox);
    }

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const h = Math.max(0.001, size.y);
    const scale = 1.0 / h;
    const mNorm = new THREE.Matrix4().compose(
      new THREE.Vector3(-center.x * scale, -box.min.y * scale, -center.z * scale),
      new THREE.Quaternion(),
      new THREE.Vector3(scale, scale, scale)
    );

    for (const p of parts) {
      p.geometry.applyMatrix4(mNorm);
      p.geometry.computeVertexNormals();
    }

    return {
      parts,
      aspectW: size.x / h,
      aspectD: size.z / h
    };
  }

  // =========================================================================
  // 2. PROZEDURALE CHUNKY-LOW-POLY-FALLBACK-BIBLIOTHEK (WASSERDICHT)
  // =========================================================================
  function buildProceduralAsset(type, THREE) {
    const parts = [];
    const P = (geo, hex, tx, ty, tz, rx, ry, rz, sx, sy, sz) =>
      parts.push(makePart(geo, hex, tx, ty, tz, rx, ry, rz, sx, sy, sz, THREE));

    switch (type) {
      case 'pine_tree': {
        P(new THREE.CylinderGeometry(0.07, 0.11, 0.28, 6), '#8D6E55', 0, 0.14, 0);
        P(new THREE.ConeGeometry(0.36, 0.42, 7), '#5F7A5B', 0, 0.40, 0);
        P(new THREE.ConeGeometry(0.28, 0.38, 7), '#6D8A66', 0, 0.62, 0, 0, 0.4, 0);
        P(new THREE.ConeGeometry(0.19, 0.34, 7), '#7E9C75', 0, 0.83, 0, 0, 0.8, 0);
        break;
      }
      case 'broadleaf_tree': {
        P(new THREE.CylinderGeometry(0.075, 0.115, 0.38, 6), '#8A6B52', 0, 0.19, 0);
        P(new THREE.IcosahedronGeometry(0.32, 0), '#7C946B', 0, 0.58, 0, 0.2, 0.3, 0.1, 1.05, 0.92, 1.0);
        P(new THREE.IcosahedronGeometry(0.24, 0), '#8FA77A', 0.18, 0.66, 0.10, 0.5, 0.1, 0.3);
        P(new THREE.IcosahedronGeometry(0.23, 0), '#6F8760', -0.17, 0.62, -0.09, 0.1, 0.7, 0.2);
        P(new THREE.IcosahedronGeometry(0.20, 0), '#9BB285', 0.02, 0.80, -0.04, 0.3, 0.2, 0.4);
        break;
      }
      case 'palm_tree': {
        P(new THREE.CylinderGeometry(0.065, 0.10, 0.32, 6), '#9E7B5A', 0, 0.16, 0, 0.08, 0, 0);
        P(new THREE.CylinderGeometry(0.055, 0.068, 0.32, 6), '#A88462', 0, 0.44, 0.04, 0.16, 0, 0);
        P(new THREE.CylinderGeometry(0.045, 0.056, 0.28, 6), '#B28F6B', 0, 0.70, 0.10, 0.12, 0, 0);
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2;
          const fx = Math.sin(ang) * 0.22;
          const fz = 0.12 + Math.cos(ang) * 0.22;
          P(new THREE.BoxGeometry(0.11, 0.04, 0.42), k % 2 === 0 ? '#6E9158' : '#7FA366', fx, 0.82, fz, 0.38, ang, 0);
        }
        break;
      }
      case 'cactus_saguaro': {
        P(new THREE.CylinderGeometry(0.11, 0.12, 0.92, 7), '#6E8F64', 0, 0.46, 0);
        P(new THREE.SphereGeometry(0.11, 7, 5), '#6E8F64', 0, 0.92, 0);
        P(new THREE.CylinderGeometry(0.075, 0.08, 0.24, 6), '#7C9D70', 0.16, 0.46, 0, 0, 0, -Math.PI * 0.45);
        P(new THREE.CylinderGeometry(0.075, 0.08, 0.28, 6), '#7C9D70', 0.26, 0.62, 0);
        P(new THREE.CylinderGeometry(0.07, 0.075, 0.22, 6), '#66875D', -0.15, 0.56, 0, 0, 0, Math.PI * 0.45);
        P(new THREE.CylinderGeometry(0.07, 0.075, 0.22, 6), '#66875D', -0.24, 0.70, 0);
        break;
      }
      case 'boulder_rock': {
        P(new THREE.DodecahedronGeometry(0.45, 0), '#9C968D', 0, 0.36, 0, 0.4, 0.6, 0.2, 1.25, 0.85, 1.05);
        P(new THREE.IcosahedronGeometry(0.28, 0), '#AEAAA1', 0.30, 0.22, 0.16, 0.2, 0.9, 0.1, 1.1, 0.8, 0.95);
        break;
      }
      case 'alpine_cabin': {
        P(new THREE.BoxGeometry(0.76, 0.52, 0.62), '#C7A683', 0, 0.26, 0);
        P(new THREE.ConeGeometry(0.62, 0.42, 4), '#8C5E49', 0, 0.70, 0, 0, Math.PI * 0.25, 0, 1.15, 1.0, 0.98);
        P(new THREE.BoxGeometry(0.14, 0.30, 0.14), '#7B756D', 0.20, 0.74, -0.10);
        P(new THREE.BoxGeometry(0.18, 0.26, 0.05), '#6E503B', 0, 0.14, 0.32);
        break;
      }
      case 'lighthouse': {
        P(new THREE.CylinderGeometry(0.24, 0.32, 0.18, 8), '#A8A39A', 0, 0.09, 0);
        P(new THREE.CylinderGeometry(0.18, 0.23, 0.24, 8), '#F3F1EC', 0, 0.29, 0);
        P(new THREE.CylinderGeometry(0.15, 0.18, 0.20, 8), '#C65B4B', 0, 0.50, 0);
        P(new THREE.CylinderGeometry(0.13, 0.15, 0.20, 8), '#F3F1EC', 0, 0.69, 0);
        P(new THREE.CylinderGeometry(0.18, 0.17, 0.05, 8), '#464A50', 0, 0.81, 0);
        P(new THREE.CylinderGeometry(0.12, 0.12, 0.11, 8), '#F4D58D', 0, 0.88, 0);
        P(new THREE.ConeGeometry(0.15, 0.13, 8), '#C65B4B', 0, 0.99, 0);
        break;
      }
      case 'cloud_cluster': {
        P(new THREE.IcosahedronGeometry(0.32, 1), '#F6F4EF', 0, 0.34, 0, 0, 0, 0, 1.25, 0.85, 0.95);
        P(new THREE.IcosahedronGeometry(0.26, 1), '#F2EFE9', 0.32, 0.28, 0.04, 0, 0.4, 0, 1.15, 0.82, 0.90);
        P(new THREE.IcosahedronGeometry(0.25, 1), '#F2EFE9', -0.30, 0.27, -0.05, 0, 0.8, 0, 1.10, 0.80, 0.92);
        P(new THREE.IcosahedronGeometry(0.22, 1), '#FAF9F5', 0.10, 0.48, -0.04, 0, 0.2, 0, 1.10, 0.82, 0.88);
        break;
      }
      case 'whale_humpback': {
        // Chunky skulpturaler Wal entlang +Z (Kopf vorne bei +Z, Fluke hinten bei -Z)
        P(new THREE.IcosahedronGeometry(0.28, 1), '#4D6B82', 0, 0.30, 0.22, 0, 0, 0, 0.92, 0.85, 1.45);
        P(new THREE.IcosahedronGeometry(0.24, 1), '#D8D6CF', 0, 0.20, 0.26, 0, 0, 0, 0.82, 0.48, 1.25);
        P(new THREE.CylinderGeometry(0.09, 0.20, 0.44, 7), '#4D6B82', 0, 0.29, -0.24, Math.PI * 0.5, 0, 0);
        // Brustflossen
        P(new THREE.BoxGeometry(0.46, 0.055, 0.16), '#5C7C94', 0.28, 0.22, 0.14, 0.1, -0.35, -0.28);
        P(new THREE.BoxGeometry(0.46, 0.055, 0.16), '#5C7C94', -0.28, 0.22, 0.14, 0.1, 0.35, 0.28);
        // Schwanzfluke
        P(new THREE.BoxGeometry(0.48, 0.05, 0.20), '#435E73', 0, 0.29, -0.50, 0.12, 0, 0);
        break;
      }
      case 'fish_koi': {
        P(new THREE.IcosahedronGeometry(0.24, 1), '#D97B48', 0, 0.26, 0.10, 0, 0, 0, 0.62, 0.72, 1.55);
        P(new THREE.ConeGeometry(0.18, 0.34, 4), '#E8965E', 0, 0.26, -0.32, Math.PI * 0.5, 0, 0, 0.35, 1.0, 1.15);
        P(new THREE.BoxGeometry(0.04, 0.16, 0.18), '#F3F1EC', 0, 0.42, 0.05, -0.25, 0, 0);
        break;
      }
      case 'seabird': {
        P(new THREE.IcosahedronGeometry(0.16, 0), '#F5F3EE', 0, 0.22, 0.04, 0, 0, 0, 0.72, 0.68, 1.65);
        P(new THREE.ConeGeometry(0.055, 0.16, 5), '#D98E45', 0, 0.22, 0.34, Math.PI * 0.5, 0, 0);
        P(new THREE.BoxGeometry(0.56, 0.045, 0.18), '#EAE7DF', 0.30, 0.28, 0.02, 0, -0.22, 0.22);
        P(new THREE.BoxGeometry(0.56, 0.045, 0.18), '#EAE7DF', -0.30, 0.28, 0.02, 0, 0.22, -0.22);
        P(new THREE.BoxGeometry(0.18, 0.04, 0.16), '#9EA5AD', 0, 0.22, -0.24, 0.1, 0, 0);
        break;
      }
      case 'deer_elk': {
        // Chunky Hirsch / Steinbock
        P(new THREE.BoxGeometry(0.26, 0.26, 0.54), '#A67C58', 0, 0.52, 0);
        P(new THREE.CylinderGeometry(0.045, 0.04, 0.42, 5), '#8F6847', 0.08, 0.21, 0.18);
        P(new THREE.CylinderGeometry(0.045, 0.04, 0.42, 5), '#8F6847', -0.08, 0.21, 0.18);
        P(new THREE.CylinderGeometry(0.045, 0.04, 0.42, 5), '#8F6847', 0.08, 0.21, -0.18);
        P(new THREE.CylinderGeometry(0.045, 0.04, 0.42, 5), '#8F6847', -0.08, 0.21, -0.18);
        P(new THREE.CylinderGeometry(0.075, 0.10, 0.28, 6), '#A67C58', 0, 0.72, 0.24, 0.28, 0, 0);
        P(new THREE.BoxGeometry(0.15, 0.14, 0.24), '#B28862', 0, 0.86, 0.34, 0.1, 0, 0);
        P(new THREE.CylinderGeometry(0.022, 0.026, 0.24, 5), '#E3DDD0', 0.08, 0.99, 0.28, -0.35, 0, -0.35);
        P(new THREE.CylinderGeometry(0.022, 0.026, 0.24, 5), '#E3DDD0', -0.08, 0.99, 0.28, -0.35, 0, 0.35);
        break;
      }
      case 'polar_bear': {
        P(new THREE.BoxGeometry(0.36, 0.34, 0.64), '#F3F1EC', 0, 0.46, 0);
        P(new THREE.CylinderGeometry(0.068, 0.064, 0.32, 6), '#E7E4DC', 0.12, 0.16, 0.20);
        P(new THREE.CylinderGeometry(0.068, 0.064, 0.32, 6), '#E7E4DC', -0.12, 0.16, 0.20);
        P(new THREE.CylinderGeometry(0.068, 0.064, 0.32, 6), '#E7E4DC', 0.12, 0.16, -0.20);
        P(new THREE.CylinderGeometry(0.068, 0.064, 0.32, 6), '#E7E4DC', -0.12, 0.16, -0.20);
        P(new THREE.BoxGeometry(0.24, 0.22, 0.28), '#F7F6F2', 0, 0.56, 0.40, 0.08, 0, 0);
        P(new THREE.BoxGeometry(0.07, 0.06, 0.05), '#363A40', 0, 0.54, 0.54);
        break;
      }
      case 'elephant_africa': {
        // Chunky afrikanischer Elefant mit Rüssel, großen Ohren & Stoßzähnen
        P(new THREE.BoxGeometry(0.46, 0.44, 0.68), '#8C8982', 0, 0.54, 0);
        P(new THREE.CylinderGeometry(0.085, 0.08, 0.38, 6), '#7D7A73', 0.15, 0.19, 0.22);
        P(new THREE.CylinderGeometry(0.085, 0.08, 0.38, 6), '#7D7A73', -0.15, 0.19, 0.22);
        P(new THREE.CylinderGeometry(0.085, 0.08, 0.38, 6), '#7D7A73', 0.15, 0.19, -0.22);
        P(new THREE.CylinderGeometry(0.085, 0.08, 0.38, 6), '#7D7A73', -0.15, 0.19, -0.22);
        P(new THREE.BoxGeometry(0.36, 0.36, 0.34), '#96938C', 0, 0.64, 0.42);
        // Große abstehende Ohren
        P(new THREE.BoxGeometry(0.07, 0.32, 0.26), '#85827B', 0.23, 0.66, 0.36, 0, -0.35, -0.15);
        P(new THREE.BoxGeometry(0.07, 0.32, 0.26), '#85827B', -0.23, 0.66, 0.36, 0, 0.35, 0.15);
        // Gebogener Rüssel
        P(new THREE.CylinderGeometry(0.055, 0.075, 0.36, 6), '#8A8780', 0, 0.46, 0.62, 0.32, 0, 0);
        P(new THREE.CylinderGeometry(0.04, 0.055, 0.20, 6), '#8A8780', 0, 0.28, 0.72, -0.25, 0, 0);
        // Elfenbein-Stoßzähne
        P(new THREE.ConeGeometry(0.035, 0.26, 5), '#F4F0E4', 0.11, 0.50, 0.62, 1.15, 0, -0.12);
        P(new THREE.ConeGeometry(0.035, 0.26, 5), '#F4F0E4', -0.11, 0.50, 0.62, 1.15, 0, 0.12);
        break;
      }
      case 'giraffe_africa': {
        // Unverwechselbare chunky Giraffe mit langem Hals
        P(new THREE.BoxGeometry(0.22, 0.24, 0.44), '#D4A85E', 0, 0.48, 0);
        P(new THREE.CylinderGeometry(0.036, 0.032, 0.44, 5), '#C4964E', 0.07, 0.22, 0.15);
        P(new THREE.CylinderGeometry(0.036, 0.032, 0.44, 5), '#C4964E', -0.07, 0.22, 0.15);
        P(new THREE.CylinderGeometry(0.036, 0.032, 0.44, 5), '#C4964E', 0.07, 0.22, -0.15);
        P(new THREE.CylinderGeometry(0.036, 0.032, 0.44, 5), '#C4964E', -0.07, 0.22, -0.15);
        // Langer Hals + kontrastierender Mähnen-Akzent
        P(new THREE.CylinderGeometry(0.052, 0.08, 0.54, 6), '#DCAF65', 0, 0.78, 0.19, 0.20, 0, 0);
        P(new THREE.BoxGeometry(0.04, 0.46, 0.06), '#8E5E36', 0, 0.78, 0.12, 0.20, 0, 0);
        P(new THREE.BoxGeometry(0.11, 0.10, 0.22), '#DCAF65', 0, 1.04, 0.29, 0.12, 0, 0);
        P(new THREE.CylinderGeometry(0.014, 0.016, 0.09, 5), '#8E5E36', 0.035, 1.11, 0.24);
        P(new THREE.CylinderGeometry(0.014, 0.016, 0.09, 5), '#8E5E36', -0.035, 1.11, 0.24);
        break;
      }
      case 'acacia_tree': {
        // Afrikanische Schirmakazie (flache, breite Schirmkrone)
        P(new THREE.CylinderGeometry(0.055, 0.095, 0.56, 6), '#7E5E44', 0, 0.28, 0, 0.05, 0, 0.04);
        P(new THREE.CylinderGeometry(0.038, 0.05, 0.28, 5), '#7E5E44', 0.14, 0.56, 0.04, 0, 0, -0.55);
        P(new THREE.CylinderGeometry(0.038, 0.05, 0.26, 5), '#7E5E44', -0.13, 0.55, -0.04, 0, 0, 0.52);
        P(new THREE.CylinderGeometry(0.46, 0.36, 0.16, 8), '#738C56', 0, 0.74, 0);
        P(new THREE.CylinderGeometry(0.30, 0.24, 0.13, 7), '#839D64', 0.22, 0.70, 0.08);
        P(new THREE.CylinderGeometry(0.28, 0.22, 0.12, 7), '#667E4C', -0.22, 0.69, -0.06);
        break;
      }
      case 'camel_desert': {
        // Wüsten-Dromedar / Kamel mit Höcker
        P(new THREE.BoxGeometry(0.26, 0.26, 0.52), '#CBA77A', 0, 0.52, 0);
        P(new THREE.IcosahedronGeometry(0.18, 0), '#C29B6B', 0, 0.70, -0.02, 0, 0, 0, 0.85, 0.95, 1.15);
        P(new THREE.CylinderGeometry(0.04, 0.036, 0.44, 5), '#B89162', 0.09, 0.22, 0.18);
        P(new THREE.CylinderGeometry(0.04, 0.036, 0.44, 5), '#B89162', -0.09, 0.22, 0.18);
        P(new THREE.CylinderGeometry(0.04, 0.036, 0.44, 5), '#B89162', 0.09, 0.22, -0.18);
        P(new THREE.CylinderGeometry(0.04, 0.036, 0.44, 5), '#B89162', -0.09, 0.22, -0.18);
        P(new THREE.CylinderGeometry(0.065, 0.085, 0.32, 6), '#CBA77A', 0, 0.66, 0.32, 0.55, 0, 0);
        P(new THREE.BoxGeometry(0.13, 0.12, 0.22), '#D4B285', 0, 0.78, 0.44);
        break;
      }
      case 'kangaroo_aus': {
        // Australisches Känguru (aufrecht mit kräftigem Schwanz)
        P(new THREE.IcosahedronGeometry(0.22, 0), '#B87A52', 0, 0.42, 0, 0.25, 0, 0, 0.85, 1.25, 0.95);
        P(new THREE.CylinderGeometry(0.045, 0.075, 0.46, 6), '#A66A45', 0, 0.18, -0.26, -0.95, 0, 0);
        P(new THREE.BoxGeometry(0.08, 0.24, 0.18), '#A66A45', 0.11, 0.14, 0.06);
        P(new THREE.BoxGeometry(0.08, 0.24, 0.18), '#A66A45', -0.11, 0.14, 0.06);
        P(new THREE.CylinderGeometry(0.06, 0.09, 0.24, 6), '#C2845B', 0, 0.70, 0.10, 0.22, 0, 0);
        P(new THREE.BoxGeometry(0.13, 0.12, 0.22), '#C88C64', 0, 0.82, 0.19);
        P(new THREE.BoxGeometry(0.035, 0.12, 0.04), '#A66A45', 0.045, 0.92, 0.14);
        P(new THREE.BoxGeometry(0.035, 0.12, 0.04), '#A66A45', -0.045, 0.92, 0.14);
        break;
      }
      case 'panda_asia': {
        // Schwarz-weißer Riesenpanda
        P(new THREE.IcosahedronGeometry(0.28, 1), '#F4F3EE', 0, 0.40, 0, 0, 0, 0, 0.95, 0.90, 1.25);
        P(new THREE.BoxGeometry(0.36, 0.22, 0.22), '#2C2E33', 0, 0.42, 0.16);
        P(new THREE.CylinderGeometry(0.07, 0.065, 0.26, 6), '#2C2E33', 0.12, 0.13, 0.18);
        P(new THREE.CylinderGeometry(0.07, 0.065, 0.26, 6), '#2C2E33', -0.12, 0.13, 0.18);
        P(new THREE.CylinderGeometry(0.07, 0.065, 0.26, 6), '#2C2E33', 0.12, 0.13, -0.18);
        P(new THREE.CylinderGeometry(0.07, 0.065, 0.26, 6), '#2C2E33', -0.12, 0.13, -0.18);
        P(new THREE.IcosahedronGeometry(0.19, 1), '#F7F6F2', 0, 0.56, 0.34);
        P(new THREE.SphereGeometry(0.06, 6, 5), '#2C2E33', 0.13, 0.70, 0.30);
        P(new THREE.SphereGeometry(0.06, 6, 5), '#2C2E33', -0.13, 0.70, 0.30);
        break;
      }
      case 'pagoda_temple': {
        // Ostasiatische Pagode (3 gestufte Dächer)
        P(new THREE.BoxGeometry(0.56, 0.22, 0.56), '#EFECE4', 0, 0.11, 0);
        P(new THREE.ConeGeometry(0.54, 0.18, 4), '#B84A39', 0, 0.30, 0, 0, Math.PI * 0.25, 0);
        P(new THREE.BoxGeometry(0.42, 0.20, 0.42), '#EFECE4', 0, 0.44, 0);
        P(new THREE.ConeGeometry(0.42, 0.16, 4), '#B84A39', 0, 0.61, 0, 0, Math.PI * 0.25, 0);
        P(new THREE.BoxGeometry(0.30, 0.18, 0.30), '#EFECE4', 0, 0.73, 0);
        P(new THREE.ConeGeometry(0.32, 0.18, 4), '#B84A39', 0, 0.90, 0, 0, Math.PI * 0.25, 0);
        break;
      }
      case 'llama_andes': {
        // Anden-Lama / Alpaka in hellem Woll-Clay
        P(new THREE.BoxGeometry(0.24, 0.26, 0.48), '#E9E2D2', 0, 0.46, 0);
        P(new THREE.CylinderGeometry(0.042, 0.038, 0.36, 5), '#D9D0BE', 0.08, 0.18, 0.16);
        P(new THREE.CylinderGeometry(0.042, 0.038, 0.36, 5), '#D9D0BE', -0.08, 0.18, 0.16);
        P(new THREE.CylinderGeometry(0.042, 0.038, 0.36, 5), '#D9D0BE', 0.08, 0.18, -0.16);
        P(new THREE.CylinderGeometry(0.042, 0.038, 0.36, 5), '#D9D0BE', -0.08, 0.18, -0.16);
        P(new THREE.CylinderGeometry(0.068, 0.082, 0.38, 6), '#EFE9DA', 0, 0.72, 0.18, 0.08, 0, 0);
        P(new THREE.BoxGeometry(0.13, 0.12, 0.22), '#F3EEE2', 0, 0.92, 0.24);
        P(new THREE.BoxGeometry(0.032, 0.10, 0.04), '#DFD7C6', 0.045, 1.01, 0.20);
        P(new THREE.BoxGeometry(0.032, 0.10, 0.04), '#DFD7C6', -0.045, 1.01, 0.20);
        break;
      }
      case 'penguin_south': {
        // Antarktis-/Südhalbkugel-Pinguin
        P(new THREE.IcosahedronGeometry(0.24, 1), '#2E3238', 0, 0.40, 0, 0, 0, 0, 0.85, 1.35, 0.80);
        P(new THREE.IcosahedronGeometry(0.20, 1), '#F5F4F0', 0, 0.38, 0.08, 0, 0, 0, 0.72, 1.15, 0.62);
        P(new THREE.IcosahedronGeometry(0.15, 1), '#2E3238', 0, 0.76, 0.02);
        P(new THREE.ConeGeometry(0.048, 0.14, 5), '#E28C3C', 0, 0.75, 0.18, Math.PI * 0.5, 0, 0);
        P(new THREE.BoxGeometry(0.10, 0.04, 0.14), '#E28C3C', 0.08, 0.02, 0.04);
        P(new THREE.BoxGeometry(0.10, 0.04, 0.14), '#E28C3C', -0.08, 0.02, 0.04);
        break;
      }
      default: {
        P(new THREE.IcosahedronGeometry(0.45, 0), '#B7A99A', 0, 0.45, 0);
        break;
      }
    }

    return normalizePartsToUnitHeight(parts, '+z', THREE);
  }

  // =========================================================================
  // 3. GLB-EXTRAKTION & FARB-SAMPLING (MATERIAL / VERTEX-COLOR / UV-TEXTUR)
  // =========================================================================
  function rgbToHex(r, g, b) {
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
    return '#' + [clamp(r), clamp(g), clamp(b)].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function sampleTextureToCanvas(texture) {
    const img = texture && texture.image;
    if (!img || !img.width || !img.height) return null;
    const w = Math.min(256, img.width);
    const h = Math.min(256, img.height);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    return { data: ctx.getImageData(0, 0, w, h).data, w, h };
  }

  function extractNormalizedGLTF(gltf, forwardAxis, THREE) {
    const root = gltf.scene || (gltf.scenes && gltf.scenes[0]);
    if (!root) return null;

    // Falls Skelett-/Morph-Animation enthalten ist: lebendigen Frame t einfrieren
    if (gltf.animations && gltf.animations.length > 0) {
      const clip = gltf.animations[0];
      const mixer = new THREE.AnimationMixer(root);
      const action = mixer.clipAction(clip);
      action.play();
      mixer.update(Math.min(clip.duration * 0.35, 1.2));
    }

    root.updateMatrixWorld(true);
    const parts = [];

    root.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      const srcGeo = obj.geometry;
      const nonIdx = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo.clone();
      nonIdx.applyMatrix4(obj.matrixWorld);

      const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
      let colorHex = '#D8D4CA';

      // Fall A: Material-Farbe (baseColorFactor)
      if (mat && mat.color) {
        colorHex = '#' + mat.color.getHexString().toUpperCase();
      }

      // Fall B: Vertex-Farben (COLOR_0)
      const colAttr = nonIdx.getAttribute('color');
      // Fall C: UV-Textur (map)
      const uvAttr = nonIdx.getAttribute('uv');
      const texSample = (mat && mat.map) ? sampleTextureToCanvas(mat.map) : null;

      if (texSample && uvAttr) {
        // Pro Dreieck UV-Mittelpunkt auf Textur abtasten & in Vertex-Farben einbacken
        const posAttr = nonIdx.getAttribute('position');
        const vCount = posAttr.count;
        const triColors = new Float32Array(vCount * 3);
        let avgR = 0, avgG = 0, avgB = 0, tCnt = 0;

        for (let i = 0; i < vCount; i += 3) {
          const u = ((uvAttr.getX(i) + uvAttr.getX(i + 1) + uvAttr.getX(i + 2)) / 3) % 1;
          const v = ((uvAttr.getY(i) + uvAttr.getY(i + 1) + uvAttr.getY(i + 2)) / 3) % 1;
          const px = Math.min(texSample.w - 1, Math.max(0, Math.floor((u < 0 ? u + 1 : u) * texSample.w)));
          const py = Math.min(texSample.h - 1, Math.max(0, Math.floor((1 - (v < 0 ? v + 1 : v)) * texSample.h)));
          const idx = (py * texSample.w + px) * 4;
          const r = texSample.data[idx] / 255;
          const g = texSample.data[idx + 1] / 255;
          const b = texSample.data[idx + 2] / 255;
          for (let k = 0; k < 3; k++) {
            triColors[(i + k) * 3] = r;
            triColors[(i + k) * 3 + 1] = g;
            triColors[(i + k) * 3 + 2] = b;
          }
          avgR += r; avgG += g; avgB += b; tCnt++;
        }
        nonIdx.setAttribute('color', new THREE.BufferAttribute(triColors, 3));
        if (tCnt > 0) colorHex = rgbToHex(avgR / tCnt, avgG / tCnt, avgB / tCnt);
      } else if (colAttr) {
        let r = 0, g = 0, b = 0;
        for (let i = 0; i < colAttr.count; i++) {
          r += colAttr.getX(i); g += colAttr.getY(i); b += colAttr.getZ(i);
        }
        if (colAttr.count > 0) colorHex = rgbToHex(r / colAttr.count, g / colAttr.count, b / colAttr.count);
      }

      parts.push({ geometry: nonIdx, colorHex });
    });

    if (parts.length === 0) return null;
    return normalizePartsToUnitHeight(parts, forwardAxis || '+z', THREE);
  }

  // =========================================================================
  // 4. ASSET-POOL MANAGER
  // =========================================================================
  function createAssetPool(THREE, GLTFLoaderClass) {
    let manifest = BUILTIN_MANIFEST.map((m) => ({ ...m }));
    const geometryCache = new Map(); // id -> { parts, aspectW, aspectD, isGLB }
    const loader = GLTFLoaderClass ? new GLTFLoaderClass() : null;
    let customGlbCount = 0;

    function getProcedural(meta) {
      const key = `proc:${meta.id}`;
      if (!geometryCache.has(key)) {
        const built = buildProceduralAsset(meta.proceduralType || meta.id, THREE);
        geometryCache.set(key, { ...built, isGLB: false });
      }
      return geometryCache.get(key);
    }

    function getAssetData(id) {
      if (geometryCache.has(`glb:${id}`)) return geometryCache.get(`glb:${id}`);
      const meta = manifest.find((m) => m.id === id) || manifest[0];
      return getProcedural(meta);
    }

    function getManifest() {
      return manifest;
    }

    function getMetaById(id) {
      return manifest.find((m) => m.id === id) || null;
    }

    async function loadGLBFromUrl(url, meta) {
      if (!loader) return false;
      try {
        const gltf = await loader.loadAsync(url);
        const extracted = extractNormalizedGLTF(gltf, meta.forwardAxis, THREE);
        if (extracted) {
          geometryCache.set(`glb:${meta.id}`, { ...extracted, isGLB: true });
          return true;
        }
      } catch (err) {
        // Fallback auf prozedurales Asset bleibt aktiv
      }
      return false;
    }

    async function loadServerManifest() {
      try {
        const resp = await fetch('./assets/assets.json', { headers: { Accept: 'application/json' } });
        if (resp.ok) {
          const json = await resp.json();
          if (json && Array.isArray(json.assets) && json.assets.length > 0) {
            manifest = json.assets;
          }
        }
      } catch (err) {
        // Lokaler file://-Fallback: BUILTIN_MANIFEST bleibt aktiv
      }

      // Optional vorhandene .glb-Dateien im Hintergrund nachladen
      if (loader) {
        await Promise.all(
          manifest.map((meta) => meta.file ? loadGLBFromUrl(meta.file, meta) : Promise.resolve(false))
        );
      }
      return manifest;
    }

    async function loadLocalFiles(fileList) {
      if (!loader || !fileList || fileList.length === 0) return 0;
      const files = Array.from(fileList);
      let loaded = 0;

      // Falls assets.json im Ordner liegt, zuerst einlesen
      const manifestFile = files.find((f) => f.name.toLowerCase() === 'assets.json');
      if (manifestFile) {
        try {
          const txt = await manifestFile.text();
          const parsed = JSON.parse(txt);
          if (parsed && Array.isArray(parsed.assets) && parsed.assets.length > 0) {
            manifest = parsed.assets;
          }
        } catch (err) {
          // Weiter mit aktuellem Manifest
        }
      }

      const glbFiles = files.filter((f) => /\.(glb|gltf)$/i.test(f.name));
      for (const f of glbFiles) {
        const lowerName = f.name.toLowerCase();
        const baseName = lowerName.replace(/\.(glb|gltf)$/i, '');
        let meta = manifest.find((m) =>
          (m.file && m.file.toLowerCase().endsWith('/' + lowerName)) ||
          m.id.toLowerCase() === baseName ||
          baseName.includes(m.id.split('_')[0])
        );

        if (!meta) {
          customGlbCount++;
          meta = {
            id: `custom_${baseName}_${customGlbCount}`,
            name: f.name.replace(/\.(glb|gltf)$/i, ''),
            file: f.name,
            proceduralType: 'boulder_rock',
            role: 'hero',
            poseProfile: 'land_grounded',
            regions: ['arctic', 'alpine', 'temperate', 'coastal', 'tropical', 'desert'],
            latRange: [-85, 85],
            altRangeM: [-500, 9000],
            surface: 'land',
            maxSlopeDeg: 35,
            targetHeightMm: [11, 16],
            footprintRadiusMm: 7.0,
            embedDepthMm: 0.6,
            forwardAxis: '+z',
            sinkRatio: 0,
            bendStrength: 0
          };
          manifest.push(meta);
        }

        const objUrl = URL.createObjectURL(f);
        try {
          const ok = await loadGLBFromUrl(objUrl, meta);
          if (ok) loaded++;
        } finally {
          URL.revokeObjectURL(objUrl);
        }
      }

      return loaded;
    }

    return {
      getManifest,
      getMetaById,
      getAssetData,
      loadServerManifest,
      loadLocalFiles
    };
  }

  global.GeoDioramaAssets = {
    BUILTIN_MANIFEST,
    createAssetPool
  };
})(window);
