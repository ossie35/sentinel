import { Vector3, MathUtils } from 'three';
const rad = MathUtils.degToRad;

export function toVector(lat, lon, r = 1) {
  return new Vector3(
    r * Math.cos(rad(lat)) * Math.cos(rad(lon)),
    r * Math.sin(rad(lat)),
    -r * Math.cos(rad(lat)) * Math.sin(rad(lon)));
}

// Approximate subsolar point (good to about a degree or two).
export function sunDirection(date) {
  const dayOfYear = (date - Date.UTC(date.getUTCFullYear(), 0, 0)) / 864e5;
  const declination = -23.44 * Math.cos(rad(360 / 365 * (dayOfYear + 10)));
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60;
  return toVector(declination, (12 - hours) * 15);
}
