// Address suggestions at checkout (Google Places API – new). Only loads when a key is set in
// Admin → Settings → Countries → "Address suggestions at checkout". Without a key it is a normal input.
import React, { useEffect, useRef, useState } from 'react';

let loading = null;
function loadGoogle(key) {
  if (typeof window === 'undefined') return Promise.reject(new Error('server'));
  if (window.google?.maps?.importLibrary) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&libraries=places&callback=__ydPlaces`;
    s.async = true;
    window.__ydPlaces = () => resolve();
    s.onerror = () => { loading = null; reject(new Error('Google Maps did not load')); };
    document.head.appendChild(s);
  });
  return loading;
}

/** Google address parts → our address fields */
function toAddress(comps) {
  const get = (type, short = false) => { const c = comps.find((x) => x.types.includes(type)); return c ? (short ? c.shortText : c.longText) : ''; };
  const street = [get('street_number'), get('route')].filter(Boolean).join(' ');
  return {
    address1: street || get('premise') || get('point_of_interest'),
    address2: get('subpremise'),
    city: get('locality') || get('postal_town') || get('sublocality_level_1') || get('administrative_area_level_2'),
    province: get('administrative_area_level_1', true),
    provinceName: get('administrative_area_level_1'),
    zip: get('postal_code'),
    country: get('country', true),
  };
}

export function AddressInput({ apiKey, country, value, onChange, onPick, ...rest }) {
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const lib = useRef(null);
  const token = useRef(null);
  const timer = useRef(null);
  const typed = useRef(false);
  useEffect(() => {
    if (!apiKey) return;
    loadGoogle(apiKey).then(async () => { lib.current = await window.google.maps.importLibrary('places'); }).catch((e) => console.warn('[address suggestions]', e.message));
  }, [apiKey]);
  useEffect(() => {
    if (!apiKey || !typed.current) return undefined;
    clearTimeout(timer.current);
    const q = String(value || '').trim();
    if (q.length < 3 || !lib.current) { setList([]); return undefined; }
    timer.current = setTimeout(async () => {
      try {
        const L = lib.current;
        if (!token.current) token.current = new L.AutocompleteSessionToken();
        const { suggestions } = await L.AutocompleteSuggestion.fetchAutocompleteSuggestions({ input: q, sessionToken: token.current, includedRegionCodes: country ? [country.toLowerCase()] : undefined, includedPrimaryTypes: ['street_address', 'premise', 'subpremise', 'route'] });
        setList((suggestions || []).map((s) => s.placePrediction).filter(Boolean).slice(0, 5)); setOpen(true); setActive(-1);
      } catch (e) { console.warn('[address suggestions]', e.message); setList([]); }
    }, 250);
    return () => clearTimeout(timer.current);
  }, [value, apiKey, country]);
  const pick = async (p) => {
    setOpen(false); setList([]);
    try {
      const place = p.toPlace();
      await place.fetchFields({ fields: ['addressComponents'] });
      token.current = null; // one session = typing + one pick (cheaper)
      onPick(toAddress(place.addressComponents || []));
    } catch (e) { console.warn('[address suggestions]', e.message); }
  };
  if (!apiKey) return <input value={value} onChange={onChange} {...rest} />;
  return (
    <span className="yd-addr-ac">
      <input value={value} {...rest} role="combobox" aria-expanded={open && list.length > 0} aria-autocomplete="list" autoComplete="off"
        onChange={(e) => { typed.current = true; onChange(e); }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (!open || !list.length) return;
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(list.length - 1, a + 1)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
          else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick(list[active]); }
          else if (e.key === 'Escape') setOpen(false);
        }} />
      {open && list.length ? (
        <ul className="yd-addr-list" role="listbox">
          {list.map((p, i) => (
            <li key={p.placeId} role="option" aria-selected={i === active} className={i === active ? 'is-on' : ''} onMouseDown={(e) => { e.preventDefault(); pick(p); }}>
              <b>{p.mainText?.text || p.text?.text}</b><small>{p.secondaryText?.text || ''}</small>
            </li>
          ))}
          <li className="yd-addr-by" aria-hidden="true">powered by Google</li>
        </ul>
      ) : null}
    </span>
  );
}
