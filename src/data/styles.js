import { CARVE } from './carve.js';

export const SLICES = CARVE.SLICES;

export const STYLES = [
  {
    id: 'naruko',
    name: '鳴子系',
    origin: '宮城・鳴子温泉',
    hint: '肩と裾が張った安定した姿。首のくびれがはっきりしている',
    profile: [
      [0.00, 0.00], [0.02, 0.48], [0.06, 0.80], [0.12, 0.88],
      [0.18, 0.84], [0.22, 0.62], [0.25, 0.40],
      [0.28, 0.74], [0.32, 0.80],
      [0.60, 0.66], [0.85, 0.74], [0.97, 0.80], [1.00, 0.78],
    ],
    palette: ['#2B2724', '#C7302B', '#4E7A4A'],
    bands: [
      { t: 0.36, width: 0.012, color: '#C7302B' },
      { t: 0.40, width: 0.008, color: '#2B2724' },
      { t: 0.88, width: 0.014, color: '#C7302B' },
      { t: 0.92, width: 0.008, color: '#4E7A4A' },
    ],
  },
  {
    id: 'togatta',
    name: '遠刈田系',
    origin: '宮城・蔵王町遠刈田',
    hint: '頭が大きく、胴は細い直胴',
    profile: [
      [0.00, 0.00], [0.02, 0.55], [0.06, 0.90], [0.14, 0.98],
      [0.21, 0.90], [0.26, 0.44],
      [0.30, 0.58], [0.60, 0.56], [0.90, 0.58], [1.00, 0.60],
    ],
    palette: ['#2B2724', '#C7302B', '#4E7A4A'],
    bands: [
      { t: 0.34, width: 0.010, color: '#C7302B' },
      { t: 0.94, width: 0.010, color: '#C7302B' },
    ],
  },
  {
    id: 'yajiro',
    name: '弥治郎系',
    origin: '宮城・白石市弥治郎',
    hint: '頭にベレー帽のような多色の輪模様。胴はくびれて裾が広がる',
    profile: [
      [0.00, 0.00], [0.02, 0.58], [0.05, 0.88], [0.12, 0.96],
      [0.20, 0.88], [0.25, 0.42],
      [0.29, 0.66], [0.50, 0.54], [0.75, 0.62], [0.95, 0.80], [1.00, 0.78],
    ],
    palette: ['#2B2724', '#C7302B', '#4E7A4A', '#C9A227'],
    bands: [
      { t: 0.025, width: 0.016, color: '#C7302B' },
      { t: 0.055, width: 0.012, color: '#4E7A4A' },
      { t: 0.085, width: 0.010, color: '#C9A227' },
      { t: 0.40, width: 0.012, color: '#C7302B' },
      { t: 0.90, width: 0.012, color: '#4E7A4A' },
    ],
  },
];

export function getStyle(id) {
  return STYLES.find(s => s.id === id) || STYLES[0];
}

function catmull(p0, p1, p2, p3, u) {
  const u2 = u * u;
  const u3 = u2 * u;
  return 0.5 * (
    (2 * p1) +
    (-p0 + p2) * u +
    (2*p0 - 5*p1 + 4*p2 - p3) * u2 +
    (-p0 + 3*p1 - 3*p2 + p3) * u3
  );
}

export function expandProfile(points, count = SLICES) {
  const out = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    let seg = 0;
    while (seg < points.length - 2 && t > points[seg + 1][0]) seg++;
    const a = points[Math.max(0, seg - 1)];
    const b = points[seg];
    const c = points[Math.min(points.length - 1, seg + 1)];
    const d = points[Math.min(points.length - 1, seg + 2)];
    const span = Math.max(1e-6, c[0] - b[0]);
    const u = Math.max(0, Math.min(1, (t - b[0]) / span));
    out[i] = Math.max(0, Math.min(1.05, catmull(a[1], b[1], c[1], d[1], u))) * CARVE.R0;
  }
  return out;
}
