// Desistore brand colours. Colours saved earlier in the theme editor or store settings
// (old cream, coral, pink, yellow, near-black "navy" ...) are shown in the new brand colour,
// so the live site never mixes the old look with the new one.
import LEGACY from './brand-map.json' with { type: 'json' };

export const BRAND = {
  navyDeep: '#031B3D', navy: '#062B5C', orange: '#FF6B00', orangeBright: '#FF8A00', green: '#138A36',
  white: '#FFFFFF', light: '#F7F9FC', border: '#DDE4EC', text: '#172033', muted: '#667085',
};

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** new brand colour for a colour value; anything not from the old palette is kept */
export function brandColor(v) {
  if (typeof v !== 'string') return v;
  const t = v.trim();
  if (!HEX.test(t)) return v;
  return LEGACY[t.toLowerCase()] || v;
}

/** same, for every colour value inside a settings object */
export function brandSettings(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  let out = null;
  for (const k of Object.keys(obj)) {
    const v = obj[k];
    if (typeof v === 'string' && HEX.test(v.trim())) {
      const n = brandColor(v);
      if (n !== v) { out = out || { ...obj }; out[k] = n; }
    }
  }
  return out || obj;
}
