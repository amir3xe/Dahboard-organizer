import type { Race } from './model';
export async function coverPhoto(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 12_000_000)
    throw Error('Choisissez une photo JPEG, PNG ou WebP de moins de 12 Mo.');
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw Error('Lecture de la photo impossible.');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.85);
  } finally {
    bitmap.close();
  }
}
interface Point {
  lat: number;
  lon: number;
  ele: number | null;
}
const rad = Math.PI / 180;
function meters(a: Point, b: Point) {
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(h)));
}
function readPoint(node: Element): Point {
  const lat = node.getAttribute('lat'),
    lon = node.getAttribute('lon');
  if (
    !lat?.trim() ||
    !lon?.trim() ||
    !Number.isFinite(Number(lat)) ||
    !Number.isFinite(Number(lon)) ||
    Math.abs(Number(lat)) > 90 ||
    Math.abs(Number(lon)) > 180
  )
    throw Error('Coordonnées GPS incorrectes.');
  const elevation = node.querySelector('ele')?.textContent;
  return {
    lat: Number(lat),
    lon: Number(lon),
    ele: elevation && Number.isFinite(Number(elevation)) ? Number(elevation) : null,
  };
}
export async function readTrack(file: File): Promise<Pick<Race, 'track' | 'km' | 'up' | 'down'> & { hasElevation: boolean }> {
  if (file.size > 8_000_000) throw Error('Le fichier GPX doit peser moins de 8 Mo.');
  const xml = await file.text();
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.documentElement.localName !== 'gpx')
    throw Error('Ce fichier ne contient pas de trace GPX valide.');
  const segments: Point[][] = [];
  let distance = 0,
    up = 0,
    down = 0;
  let hasElevation = false;
  let west = Infinity,
    east = -Infinity,
    north = -Infinity,
    south = Infinity;
  for (const group of doc.querySelectorAll('trkseg,rte')) {
    const points: Point[] = [];
    for (const node of group.querySelectorAll('trkpt,rtept')) {
      const p = readPoint(node);
      const prev = points.at(-1);
      if (prev) {
        distance += meters(prev, p);
        if (prev.ele !== null && p.ele !== null) {
          hasElevation = true;
          const d = p.ele - prev.ele;
          up += Math.max(0, d);
          down += Math.max(0, -d);
        }
      }
      west = Math.min(west, p.lon);
      east = Math.max(east, p.lon);
      north = Math.max(north, p.lat);
      south = Math.min(south, p.lat);
      points.push(p);
    }
    if (points.length > 1) segments.push(points);
  }
  if (!segments.length || distance <= 0)
    throw Error('La trace doit contenir au moins deux points GPS distincts.');
  const lines = plotLines(segments, west, east, north, south);
  return {
    track: { name: file.name, xml, lines },
    km: Math.max(0.001, Math.round(distance) / 1000),
    up: Math.round(up),
    down: Math.round(down),
    hasElevation,
  };
}

function plotLines(segments: Point[][], west: number, east: number, north: number, south: number) {
  const lonScale = Math.cos(((north + south) * rad) / 2);
  const width = (east - west) * lonScale,
    height = north - south;
  const zoom = Math.min(288 / (width || 1e-9), 112 / (height || 1e-9));
  return segments.map((points) =>
    points
      .filter((_, i) => i % Math.ceil(points.length / 700) === 0 || i === points.length - 1)
      .map((p) =>
        [
          (150 - (width * zoom) / 2 + (p.lon - west) * lonScale * zoom).toFixed(1),
          (60 - (height * zoom) / 2 + (north - p.lat) * zoom).toFixed(1),
        ].join(',')
      )
      .join(' ')
  );
}
