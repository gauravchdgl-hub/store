// Visitor country from the browser: its time zone (no permission needed), or – when the customer
// presses "Use my location" – the device location turned into a country/state by Google Geocoding.

const TZ_COUNTRY = {
  // North America
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Phoenix': 'US',
  'America/Anchorage': 'US', 'America/Juneau': 'US', 'America/Sitka': 'US', 'America/Nome': 'US', 'America/Adak': 'US', 'Pacific/Honolulu': 'US',
  'America/Detroit': 'US', 'America/Boise': 'US', 'America/Indiana/Indianapolis': 'US', 'America/Indiana/Knox': 'US', 'America/Indiana/Marengo': 'US',
  'America/Indiana/Petersburg': 'US', 'America/Indiana/Tell_City': 'US', 'America/Indiana/Vevay': 'US', 'America/Indiana/Vincennes': 'US',
  'America/Indiana/Winamac': 'US', 'America/Kentucky/Louisville': 'US', 'America/Kentucky/Monticello': 'US', 'America/Menominee': 'US',
  'America/North_Dakota/Center': 'US', 'America/North_Dakota/New_Salem': 'US', 'America/North_Dakota/Beulah': 'US', 'America/Puerto_Rico': 'PR',
  'America/Toronto': 'CA', 'America/Montreal': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA', 'America/Regina': 'CA',
  'America/Halifax': 'CA', 'America/St_Johns': 'CA', 'America/Moncton': 'CA', 'America/Glace_Bay': 'CA', 'America/Goose_Bay': 'CA', 'America/Whitehorse': 'CA',
  'America/Dawson': 'CA', 'America/Yellowknife': 'CA', 'America/Iqaluit': 'CA', 'America/Rankin_Inlet': 'CA', 'America/Cambridge_Bay': 'CA',
  'America/Inuvik': 'CA', 'America/Swift_Current': 'CA', 'America/Creston': 'CA', 'America/Dawson_Creek': 'CA', 'America/Fort_Nelson': 'CA',
  'America/Atikokan': 'CA', 'America/Blanc-Sablon': 'CA', 'America/Thunder_Bay': 'CA', 'America/Nipigon': 'CA', 'America/Rainy_River': 'CA',
  'America/Mexico_City': 'MX', 'America/Cancun': 'MX', 'America/Monterrey': 'MX', 'America/Tijuana': 'MX',
  // Europe
  'Europe/London': 'GB', 'Europe/Belfast': 'GB', 'Europe/Dublin': 'IE', 'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Busingen': 'DE',
  'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE', 'Europe/Luxembourg': 'LU', 'Europe/Vienna': 'AT', 'Europe/Zurich': 'CH', 'Europe/Rome': 'IT',
  'Europe/Madrid': 'ES', 'Atlantic/Canary': 'ES', 'Africa/Ceuta': 'ES', 'Europe/Lisbon': 'PT', 'Atlantic/Madeira': 'PT', 'Atlantic/Azores': 'PT',
  'Europe/Copenhagen': 'DK', 'Europe/Stockholm': 'SE', 'Europe/Oslo': 'NO', 'Europe/Helsinki': 'FI', 'Europe/Tallinn': 'EE', 'Europe/Riga': 'LV',
  'Europe/Vilnius': 'LT', 'Europe/Warsaw': 'PL', 'Europe/Prague': 'CZ', 'Europe/Bratislava': 'SK', 'Europe/Budapest': 'HU', 'Europe/Ljubljana': 'SI',
  'Europe/Zagreb': 'HR', 'Europe/Bucharest': 'RO', 'Europe/Sofia': 'BG', 'Europe/Athens': 'GR', 'Asia/Nicosia': 'CY', 'Asia/Famagusta': 'CY',
  'Europe/Malta': 'MT', 'Europe/Monaco': 'MC', 'Atlantic/Reykjavik': 'IS', 'Europe/Vaduz': 'LI', 'Europe/Andorra': 'AD', 'Europe/San_Marino': 'SM',
  'Europe/Vatican': 'VA', 'Europe/Gibraltar': 'GI', 'Europe/Jersey': 'JE', 'Europe/Guernsey': 'GG', 'Europe/Isle_of_Man': 'IM', 'Atlantic/Faroe': 'FO',
  'Atlantic/Faeroe': 'FO', 'Europe/Mariehamn': 'AX', 'Europe/Belgrade': 'RS', 'Europe/Sarajevo': 'BA', 'Europe/Skopje': 'MK', 'Europe/Podgorica': 'ME',
  'Europe/Tirane': 'AL', 'Europe/Chisinau': 'MD', 'Europe/Kyiv': 'UA', 'Europe/Kiev': 'UA', 'Europe/Uzhgorod': 'UA', 'Europe/Zaporozhye': 'UA',
  'Europe/Istanbul': 'TR', 'Asia/Istanbul': 'TR', 'Arctic/Longyearbyen': 'NO',
  // Asia-Pacific, Middle East
  'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Qatar': 'QA', 'Asia/Bahrain': 'BH', 'Asia/Kuwait': 'KW', 'Asia/Muscat': 'OM',
  'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Singapore': 'SG', 'Asia/Kuala_Lumpur': 'MY', 'Asia/Kuching': 'MY', 'Asia/Hong_Kong': 'HK',
  'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR', 'Asia/Bangkok': 'TH', 'Asia/Jakarta': 'ID', 'Asia/Manila': 'PH', 'Asia/Karachi': 'PK', 'Asia/Dhaka': 'BD',
  'Asia/Kathmandu': 'NP', 'Asia/Colombo': 'LK',
  'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU', 'Australia/Adelaide': 'AU', 'Australia/Perth': 'AU',
  'Australia/Hobart': 'AU', 'Australia/Darwin': 'AU', 'Australia/Canberra': 'AU', 'Australia/Lindeman': 'AU', 'Australia/Broken_Hill': 'AU',
  'Australia/Eucla': 'AU', 'Australia/Lord_Howe': 'AU', 'Pacific/Auckland': 'NZ', 'Pacific/Chatham': 'NZ',
  // Africa
  'Africa/Johannesburg': 'ZA', 'Africa/Nairobi': 'KE', 'Africa/Lagos': 'NG', 'Africa/Cairo': 'EG', 'Indian/Mauritius': 'MU',
};
// a state/province only where the time zone belongs to exactly one
const TZ_REGION = {
  'America/Phoenix': 'AZ', 'Pacific/Honolulu': 'HI', 'America/Anchorage': 'AK', 'America/Juneau': 'AK', 'America/Sitka': 'AK', 'America/Nome': 'AK',
  'America/Indiana/Indianapolis': 'IN', 'America/Kentucky/Louisville': 'KY', 'America/North_Dakota/Center': 'ND',
  'America/Vancouver': 'BC', 'America/Edmonton': 'AB', 'America/Winnipeg': 'MB', 'America/Regina': 'SK', 'America/Swift_Current': 'SK',
  'America/St_Johns': 'NL', 'America/Goose_Bay': 'NL', 'America/Moncton': 'NB', 'America/Whitehorse': 'YT', 'America/Dawson': 'YT',
  'America/Yellowknife': 'NT', 'America/Inuvik': 'NT', 'America/Iqaluit': 'NU', 'America/Rankin_Inlet': 'NU', 'America/Cambridge_Bay': 'NU',
  'Australia/Melbourne': 'VIC', 'Australia/Brisbane': 'QLD', 'Australia/Lindeman': 'QLD', 'Australia/Adelaide': 'SA', 'Australia/Perth': 'WA',
  'Australia/Hobart': 'TAS', 'Australia/Darwin': 'NT', 'Australia/Canberra': 'ACT',
};

export function timeZone() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; }
}
export function countryFromTimeZone(tz = timeZone()) {
  return { country: TZ_COUNTRY[tz] || '', region: TZ_REGION[tz] || '', tz };
}

const cookie = (k) => (typeof document === 'undefined' ? '' : (document.cookie.match(new RegExp(`(?:^|; )${k}=([^;]*)`)) || [])[1] || '');

/**
 * Google Geolocation API (IP / Wi-Fi / cell based, no permission pop-up) → Google Geocoding → country + state.
 * Needs the Google key (Markets → Customer country) with "Geolocation API" and "Geocoding API" switched on.
 * The answer is remembered on this device for 30 days, so Google is asked about once per visitor.
 */
export async function googleCountry(key) {
  try {
    const c = JSON.parse(localStorage.getItem('yd_geo_g') || 'null');
    if (c && c.country && Date.now() - c.t < 30 * 864e5) return c;
  } catch { /* storage off */ }
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), 6000) : 0;
  try {
    const g = await fetch(`https://www.googleapis.com/geolocation/v1/geolocate?key=${encodeURIComponent(key)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"considerIp":true}', signal: ctl?.signal,
    }).then((r) => r.json());
    if (!g?.location) return null;
    const u = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${g.location.lat},${g.location.lng}&result_type=country|administrative_area_level_1&key=${encodeURIComponent(key)}`;
    const j = await fetch(u, { signal: ctl?.signal }).then((r) => r.json());
    if (j.status !== 'OK') return null;
    const parts = j.results.flatMap((x) => x.address_components || []);
    const out = { country: parts.find((c) => c.types.includes('country'))?.short_name || '', region: '', t: Date.now() };
    // a state only when Google is sure enough (IP answers can be tens of km off)
    if (g.accuracy && g.accuracy < 20000) out.region = parts.find((c) => c.types.includes('administrative_area_level_1'))?.short_name || '';
    try { localStorage.setItem('yd_geo_g', JSON.stringify(out)); } catch { /* storage off */ }
    return out.country ? out : null;
  } catch { return null; } finally { clearTimeout(timer); }
}

/**
 * First visit only (no country chosen yet): set the delivery country from Google geolocation, else the time zone.
 * Returns true when the page should reload to show that country's prices.
 */
export async function autoCountry(layout, api) {
  // a country the customer picked is never changed; one we detected earlier is checked again
  // (e.g. India was switched on after the first visit)
  if (layout.geo?.detect === 'default' || (cookie('cc') && cookie('cca') !== '1')) return false;
  try { if (sessionStorage.getItem('yd_geo_done')) return false; sessionStorage.setItem('yd_geo_done', '1'); } catch { /* storage off */ }
  let found = null;
  if (layout.geo?.google && layout.places?.key) found = await googleCountry(layout.places.key);
  const { country, region } = found?.country ? found : countryFromTimeZone();
  // countries with "Customer redirection" off in Markets are never chosen automatically
  const active = (layout.countries || []).filter((c) => !c.noAuto).map((c) => c.code);
  if (!country || !active.includes(country)) {
    // unknown or not delivered to: keep the store's default
    if (!cookie('cc')) await api('/country', { code: layout.ctx.country, auto: true }).catch(() => {});
    return false;
  }
  if (country === layout.ctx.country && (!region || region === layout.ctx.region) && cookie('cc')) return false;
  const r = await api('/country', { code: country, region, auto: true }).catch(() => null);
  return !!r?.ok && (country !== layout.ctx.country || (!!r.region && r.region !== layout.ctx.region));
}

/** "Use my location": device location → Google Geocoding → country + state code */
export function locate(key) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Location is not available in this browser.'));
    navigator.geolocation.getCurrentPosition(async (p) => {
      try {
        const u = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${p.coords.latitude},${p.coords.longitude}&result_type=administrative_area_level_1|country&key=${encodeURIComponent(key)}`;
        const j = await fetch(u).then((r) => r.json());
        if (j.status !== 'OK') throw new Error('Your location could not be read. Please choose your country.');
        const parts = j.results.flatMap((x) => x.address_components || []);
        const country = parts.find((c) => c.types.includes('country'))?.short_name || '';
        const region = parts.find((c) => c.types.includes('administrative_area_level_1'))?.short_name || '';
        resolve({ country, region });
      } catch (e) { reject(e); }
    }, (e) => reject(new Error(e && e.code === 1 ? 'Location is blocked for this site. Allow it with the lock icon in the address bar, or choose your country below.' : 'Your location could not be found. Please choose your country below.')), { timeout: 10000, maximumAge: 3600000 });
  });
}
