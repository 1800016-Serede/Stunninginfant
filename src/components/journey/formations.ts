/**
 * Five formations for one particle field: spark, circuit, tower, network, mark.
 * Every position is generated, not modelled, so the whole journey is a single
 * buffer of points that changes shape. Deterministic seeds keep the shapes
 * identical between reloads.
 */

export type Shape = {
  positions: Float32Array;
  light: [number, number, number];
};

const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const gauss = (rand: () => number) => {
  const u = Math.max(rand(), 1e-6);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

const spark = (count: number, rand: () => number) => {
  const p = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const s = rand() < 0.12 ? 0.34 : 0.055;
    p[i * 3] = gauss(rand) * s;
    p[i * 3 + 1] = gauss(rand) * s;
    p[i * 3 + 2] = gauss(rand) * s * 0.8;
  }
  return p;
};

const circuit = (count: number, rand: () => number) => {
  const cols = 9;
  const rows = 6;
  const w = 2.5;
  const h = 1.5;
  const nodes: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      nodes.push([(c / (cols - 1) - 0.5) * w, (r / (rows - 1) - 0.5) * h]);
    }
  }
  const edges: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (c < cols - 1) edges.push([i, i + 1]);
      if (r < rows - 1) edges.push([i, i + cols]);
    }
  }
  const p = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    if (rand() < 0.42) {
      const n = nodes[Math.floor(rand() * nodes.length)];
      p[i * 3] = n[0] + gauss(rand) * 0.014;
      p[i * 3 + 1] = n[1] + gauss(rand) * 0.014;
    } else {
      const e = edges[Math.floor(rand() * edges.length)];
      const a = nodes[e[0]];
      const b = nodes[e[1]];
      const t = rand();
      p[i * 3] = a[0] + (b[0] - a[0]) * t + gauss(rand) * 0.005;
      p[i * 3 + 1] = a[1] + (b[1] - a[1]) * t + gauss(rand) * 0.005;
    }
    p[i * 3 + 2] = gauss(rand) * 0.02;
  }
  return p;
};

const tower = (count: number, rand: () => number) => {
  const layers = 8;
  const p = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const layer = Math.floor(rand() * layers);
    const shrink = 1 - (layer / layers) * 0.55;
    const halfW = 0.62 * shrink;
    const halfD = 0.62 * shrink;
    const y = -0.95 + (layer / (layers - 1)) * 1.95;
    if (rand() < 0.22) {
      p[i * 3] = (rand() - 0.5) * 2 * halfW;
      p[i * 3 + 1] = y + gauss(rand) * 0.004;
      p[i * 3 + 2] = (rand() - 0.5) * 2 * halfD;
    } else {
      const side = Math.floor(rand() * 4);
      const t = rand() * 2 - 1;
      if (side === 0) {
        p[i * 3] = t * halfW;
        p[i * 3 + 2] = halfD;
      } else if (side === 1) {
        p[i * 3] = t * halfW;
        p[i * 3 + 2] = -halfD;
      } else if (side === 2) {
        p[i * 3] = halfW;
        p[i * 3 + 2] = t * halfD;
      } else {
        p[i * 3] = -halfW;
        p[i * 3 + 2] = t * halfD;
      }
      p[i * 3 + 1] = y + gauss(rand) * 0.01;
    }
  }
  return p;
};

const network = (count: number, rand: () => number) => {
  const p = new Float32Array(count * 3);
  const clusters = 7;
  const centres: [number, number, number][] = [];

  // Seven communities on a shell, so they read as groups of people rather
  // than one even cloud of dust.
  for (let i = 0; i < clusters; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / clusters);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    centres.push([
      Math.cos(theta) * Math.sin(phi) * 1.02,
      Math.sin(theta) * Math.sin(phi) * 1.02,
      Math.cos(phi) * 0.6,
    ]);
  }

  // Only nearby communities are joined, so the web has structure instead of
  // being a uniform mesh.
  const links: [number, number][] = [];
  for (let a = 0; a < clusters; a++) {
    for (let b = a + 1; b < clusters; b++) {
      const dx = centres[a][0] - centres[b][0];
      const dy = centres[a][1] - centres[b][1];
      const dz = centres[a][2] - centres[b][2];
      if (Math.hypot(dx, dy, dz) < 1.55) links.push([a, b]);
    }
  }

  for (let i = 0; i < count; i++) {
    if (rand() < 0.6 || links.length === 0) {
      const c = centres[Math.floor(rand() * clusters)];
      p[i * 3] = c[0] + gauss(rand) * 0.075;
      p[i * 3 + 1] = c[1] + gauss(rand) * 0.075;
      p[i * 3 + 2] = c[2] + gauss(rand) * 0.075;
    } else {
      const [a, b] = links[Math.floor(rand() * links.length)];
      const t = rand();
      p[i * 3] = centres[a][0] + (centres[b][0] - centres[a][0]) * t + gauss(rand) * 0.012;
      p[i * 3 + 1] = centres[a][1] + (centres[b][1] - centres[a][1]) * t + gauss(rand) * 0.012;
      p[i * 3 + 2] = centres[a][2] + (centres[b][2] - centres[a][2]) * t + gauss(rand) * 0.012;
    }
  }

  return p;
};

/** The mark is sampled from canvas text so the last shape is the monogram. */
const mark = (count: number, rand: () => number, fallback: Float32Array) => {
  if (typeof document === "undefined") return fallback;
  const size = 320;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return fallback;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${Math.round(size * 0.6)}px Syne, "Helvetica Neue", Arial, sans-serif`;
  ctx.fillText("SI", size / 2, size / 2 + size * 0.02);

  const data = ctx.getImageData(0, 0, size, size).data;
  const points: [number, number][] = [];
  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      if (data[(y * size + x) * 4] > 128) points.push([x, y]);
    }
  }
  if (points.length < 40) return fallback;

  const p = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const [x, y] = points[Math.floor(rand() * points.length)];
    p[i * 3] = (x / size - 0.5) * 2.3 + gauss(rand) * 0.004;
    p[i * 3 + 1] = -(y / size - 0.5) * 2.3 + gauss(rand) * 0.004;
    p[i * 3 + 2] = gauss(rand) * 0.012;
  }
  return p;
};

export function buildShapes(count: number): Shape[] {
  const rand = mulberry32(97531);
  const sparkPos = spark(count, rand);
  const circuitPos = circuit(count, rand);
  const towerPos = tower(count, rand);
  const networkPos = network(count, rand);
  const markPos = mark(count, rand, networkPos);

  return [
    { positions: sparkPos, light: [0, 0, 0.35] },
    { positions: circuitPos, light: [0.15, 0.05, 0.3] },
    { positions: towerPos, light: [0, 1.0, 0.3] },
    { positions: networkPos, light: [0, 0, 0.3] },
    { positions: markPos, light: [0, 0, 0.4] },
  ];
}
