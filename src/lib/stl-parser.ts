export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface StlTriangle {
  v1: Vec3;
  v2: Vec3;
  v3: Vec3;
}

export interface StlAnalysis {
  triangles: StlTriangle[];
  triangleCount: number;
  dimensions: { x: number; y: number; z: number };
  center: Vec3;
  maxSpan: number;
  volumeCm3: number;
  estimatedWeightGrams: number;
  estimatedMinutes: number;
}

function computeAnalysis(triangles: StlTriangle[], infill = 20): StlAnalysis {
  if (triangles.length === 0) {
    return {
      triangles: [],
      triangleCount: 0,
      dimensions: { x: 0, y: 0, z: 0 },
      center: { x: 0, y: 0, z: 0 },
      maxSpan: 1,
      volumeCm3: 0,
      estimatedWeightGrams: 0,
      estimatedMinutes: 0,
    };
  }

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  let signedVolumeMm3 = 0;

  for (const t of triangles) {
    const verts = [t.v1, t.v2, t.v3];
    for (const v of verts) {
      if (v.x < minX) minX = v.x;
      if (v.y < minY) minY = v.y;
      if (v.z < minZ) minZ = v.z;
      if (v.x > maxX) maxX = v.x;
      if (v.y > maxY) maxY = v.y;
      if (v.z > maxZ) maxZ = v.z;
    }

    // Signed volume of tetrahedron with origin
    const v321 = t.v3.x * t.v2.y * t.v1.z;
    const v231 = t.v2.x * t.v3.y * t.v1.z;
    const v312 = t.v3.x * t.v1.y * t.v2.z;
    const v132 = t.v1.x * t.v3.y * t.v2.z;
    const v213 = t.v2.x * t.v1.y * t.v3.z;
    const v123 = t.v1.x * t.v2.y * t.v3.z;
    signedVolumeMm3 += (-v321 + v231 + v312 - v132 - v213 + v123) / 6;
  }

  const dx = Math.max(1, Math.round(maxX - minX));
  const dy = Math.max(1, Math.round(maxY - minY));
  const dz = Math.max(1, Math.round(maxZ - minZ));
  const volumeCm3 = Math.max(1, Math.abs(signedVolumeMm3) / 1000);

  // PLA density ~ 1.24 g/cm3, adjusted by shell + infill ratio
  const effectiveFillRatio = 0.25 + (infill / 100) * 0.75;
  const estimatedWeightGrams = Math.max(
    1,
    Math.round(volumeCm3 * 1.24 * effectiveFillRatio)
  );
  const estimatedMinutes = Math.max(15, Math.round(estimatedWeightGrams * 2.4));

  return {
    triangles,
    triangleCount: triangles.length,
    dimensions: { x: dx, y: dy, z: dz },
    center: {
      x: (minX + maxX) / 2,
      y: (minY + maxY) / 2,
      z: (minZ + maxZ) / 2,
    },
    maxSpan: Math.max(dx, dy, dz, 1),
    volumeCm3: Number(volumeCm3.toFixed(1)),
    estimatedWeightGrams,
    estimatedMinutes,
  };
}

export function parseStlBuffer(buffer: ArrayBuffer, infill = 20): StlAnalysis {
  const view = new DataView(buffer);
  if (buffer.byteLength >= 84) {
    const triCount = view.getUint32(80, true);
    const expectedSize = 84 + triCount * 50;
    if (expectedSize === buffer.byteLength) {
      const triangles: StlTriangle[] = [];
      let offset = 84;
      for (let i = 0; i < triCount; i++) {
        // skip 12 bytes normal
        const v1 = {
          x: view.getFloat32(offset + 12, true),
          y: view.getFloat32(offset + 16, true),
          z: view.getFloat32(offset + 20, true),
        };
        const v2 = {
          x: view.getFloat32(offset + 24, true),
          y: view.getFloat32(offset + 28, true),
          z: view.getFloat32(offset + 32, true),
        };
        const v3 = {
          x: view.getFloat32(offset + 36, true),
          y: view.getFloat32(offset + 40, true),
          z: view.getFloat32(offset + 44, true),
        };
        triangles.push({ v1, v2, v3 });
        offset += 50;
      }
      return computeAnalysis(triangles, infill);
    }
  }

  // Fallback to ASCII STL
  const text = new TextDecoder().decode(buffer);
  const vertexRegex = /vertex\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)/g;
  const vertices: Vec3[] = [];
  let match: RegExpExecArray | null;
  while ((match = vertexRegex.exec(text)) !== null) {
    vertices.push({
      x: parseFloat(match[1]),
      y: parseFloat(match[2]),
      z: parseFloat(match[3]),
    });
  }

  const triangles: StlTriangle[] = [];
  for (let i = 0; i + 2 < vertices.length; i += 3) {
    triangles.push({
      v1: vertices[i],
      v2: vertices[i + 1],
      v3: vertices[i + 2],
    });
  }

  return computeAnalysis(triangles, infill);
}

function addBoxTriangles(
  out: StlTriangle[],
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number
) {
  const p = [
    { x: x0, y: y0, z: z0 }, // 0
    { x: x1, y: y0, z: z0 }, // 1
    { x: x1, y: y1, z: z0 }, // 2
    { x: x0, y: y1, z: z0 }, // 3
    { x: x0, y: y0, z: z1 }, // 4
    { x: x1, y: y0, z: z1 }, // 5
    { x: x1, y: y1, z: z1 }, // 6
    { x: x0, y: y1, z: z1 }, // 7
  ];
  const faces: [number, number, number][] = [
    [0, 2, 1], [0, 3, 2], // bottom
    [4, 5, 6], [4, 6, 7], // top
    [0, 1, 5], [0, 5, 4], // front
    [2, 3, 7], [2, 7, 6], // back
    [1, 2, 6], [1, 6, 5], // right
    [3, 0, 4], [3, 4, 7], // left
  ];
  for (const [a, b, c] of faces) {
    out.push({ v1: p[a], v2: p[b], v3: p[c] });
  }
}

export function createDemoRobotBracket(infill = 20): StlAnalysis {
  const triangles: StlTriangle[] = [];
  // Base plate (90 x 60 x 10 mm)
  addBoxTriangles(triangles, -45, -30, 0, 45, 30, 10);
  // Vertical mount (20 x 60 x 45 mm)
  addBoxTriangles(triangles, -45, -30, 10, -25, 30, 55);
  // Center sensor rib (35 x 14 x 25 mm)
  addBoxTriangles(triangles, -25, -7, 10, 10, 7, 35);
  return computeAnalysis(triangles, infill);
}
