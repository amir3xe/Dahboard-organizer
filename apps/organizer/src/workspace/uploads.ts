import type { Race, TrackProfile } from './model';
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
  const elevation = node.querySelector('ele')?.textContent?.trim();
  return {
    lat: Number(lat),
    lon: Number(lon),
    ele: elevation && Number.isFinite(Number(elevation)) ? Number(elevation) : null,
  };
}
export async function readTrack(file: File) {
  if (file.size > 8_000_000) throw Error('Le fichier GPX doit peser moins de 8 Mo.');
  return parseTrack(await file.text(), file.name);
}

function parseTrack(xml: string, name: string): Pick<Race, 'track' | 'km' | 'up' | 'down'> & { hasElevation: boolean } {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.documentElement.localName !== 'gpx')
    throw Error('Ce fichier ne contient pas de trace GPX valide.');
  const segments: Point[][] = [];
  const elevationSegments: TrackProfile['segments'] = [];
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
    let elevations: TrackProfile['segments'][number] = [];
    function finishElevationSegment() {
      if (elevations.length > 1) elevationSegments.push(sampleElevations(elevations));
      elevations = [];
    }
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
      if (p.ele === null) finishElevationSegment();
      else elevations.push({ distance, altitude: p.ele });
      west = Math.min(west, p.lon);
      east = Math.max(east, p.lon);
      north = Math.max(north, p.lat);
      south = Math.min(south, p.lat);
      points.push(p);
    }
    finishElevationSegment();
    if (points.length > 1) segments.push(points);
  }
  if (!segments.length || distance <= 0)
    throw Error('La trace doit contenir au moins deux points GPS distincts.');
  const lines = plotLines(segments, west, east, north, south);
  return {
    track: { name, xml, lines, profile: { distance, segments: elevationSegments } },
    km: Math.max(0.001, Math.round(distance) / 1000),
    up: Math.round(up),
    down: Math.round(down),
    hasElevation,
  };
}

function sampleElevations(points: TrackProfile['segments'][number]) {
  const stride = Math.ceil(points.length / 350);
  if (stride === 1) return points;
  const sampled = [points[0]];
  for (let start = 1; start < points.length - 1; start += stride) {
    let low = start;
    let high = start;
    for (let index = start + 1; index < Math.min(start + stride, points.length - 1); index++) {
      if (points[index].altitude < points[low].altitude) low = index;
      if (points[index].altitude > points[high].altitude) high = index;
    }
    sampled.push(points[Math.min(low, high)]);
    if (low !== high) sampled.push(points[Math.max(low, high)]);
  }
  sampled.push(points[points.length - 1]);
  return sampled;
}

export function readSavedProfile(track: { profile?: TrackProfile; xml?: string; name: string }) {
  if (track.profile || !track.xml || typeof DOMParser === 'undefined') return track.profile;
  try { return parseTrack(track.xml, track.name).track?.profile; }
  catch { return undefined; }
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
