// Tiny PDF writer (no packages): Helvetica text, lines, boxes, JPEG/PNG images, several pages.
import zlib from 'node:zlib';

const HV = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const HB = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
// characters outside Latin-1 that WinAnsi has
const WIN = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '™': 0x99, 'Š': 0x8a, 'š': 0x9a, 'Ž': 0x8e, 'ž': 0x9e, 'Œ': 0x8c, 'œ': 0x9c, 'Ÿ': 0x9f };
const SUB = { '₹': 'Rs.', '−': '-', '×': 'x', ' ': ' ' };
export function winAnsi(str) {
  const out = [];
  for (const ch of String(str ?? '').normalize('NFC')) {
    if (SUB[ch] && ch !== '×') { for (const c of SUB[ch]) out.push(c.charCodeAt(0)); continue; }
    const c = ch.codePointAt(0);
    if (WIN[ch]) out.push(WIN[ch]);
    else if (c >= 32 && c <= 255 && !(c >= 127 && c < 160)) out.push(c);
    else if (c === 10 || c === 9) out.push(32);
    else { const d = ch.normalize('NFD')[0].codePointAt(0); out.push(d >= 32 && d < 127 ? d : 63); }
  }
  return Buffer.from(out);
}
export function width(str, size, bold = false) {
  const t = bold ? HB : HV;
  let w = 0;
  for (const b of winAnsi(str)) w += b >= 32 && b <= 126 ? t[b - 32] : 556;
  return (w * size) / 1000;
}
export function wrap(str, size, max, bold = false) {
  const lines = [];
  for (const para of String(str ?? '').split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/)) {
      const t = line ? `${line} ${word}` : word;
      if (width(t, size, bold) <= max || !line) {
        if (!line && width(word, size, bold) > max) { // very long word: cut it
          let part = '';
          for (const ch of word) { if (width(part + ch, size, bold) > max) { lines.push(part); part = ''; } part += ch; }
          line = part;
        } else line = t;
      } else { lines.push(line); line = word; }
    }
    lines.push(line);
  }
  return lines;
}
const pdfStr = (s) => {
  const b = winAnsi(s);
  let o = '(';
  for (const c of b) o += c === 40 || c === 41 || c === 92 ? `\\${String.fromCharCode(c)}` : c < 32 || c > 126 ? `\\${c.toString(8).padStart(3, '0')}` : String.fromCharCode(c);
  return o + ')';
};
const hex = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(c || '') || [0, '000000']; const n = parseInt(m[1], 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map((x) => x.toFixed(3)).join(' '); };

// ---------- images ----------
function jpegInfo(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) return null;
    const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7), comps: buf[i + 9] };
    i += 2 + len;
  }
  return null;
}
function pngDecode(buf) {
  let p = 8, w, h, depth, type, interlace, plte = null, trns = null; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), t = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; type = d[9]; interlace = d[12]; }
    else if (t === 'PLTE') plte = d; else if (t === 'tRNS') trns = d; else if (t === 'IDAT') idat.push(d); else if (t === 'IEND') break;
    p += 12 + len;
  }
  if (depth !== 8 || interlace) return null;
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type];
  if (!ch) return null;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * ch, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), out = px.subarray(y * stride, (y + 1) * stride), prev = y ? px.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? out[x - ch] : 0, b = prev ? prev[x] : 0, c = prev && x >= ch ? prev[x - ch] : 0;
      let v = row[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[x] = v & 255;
    }
  }
  const rgb = Buffer.alloc(w * h * 3), alpha = Buffer.alloc(w * h, 255);
  let hasA = false;
  for (let i = 0; i < w * h; i++) {
    let r, g, bb, al = 255;
    if (type === 0) { r = g = bb = px[i]; } else if (type === 4) { r = g = bb = px[i * 2]; al = px[i * 2 + 1]; }
    else if (type === 2) { r = px[i * 3]; g = px[i * 3 + 1]; bb = px[i * 3 + 2]; }
    else if (type === 6) { r = px[i * 4]; g = px[i * 4 + 1]; bb = px[i * 4 + 2]; al = px[i * 4 + 3]; }
    else { const k = px[i]; r = plte[k * 3]; g = plte[k * 3 + 1]; bb = plte[k * 3 + 2]; if (trns && k < trns.length) al = trns[k]; }
    rgb[i * 3] = r; rgb[i * 3 + 1] = g; rgb[i * 3 + 2] = bb; alpha[i] = al; if (al !== 255) hasA = true;
  }
  return { w, h, rgb, alpha: hasA ? alpha : null };
}

export class PDF {
  constructor({ w = 595.28, h = 841.89 } = {}) { this.W = w; this.H = h; this.pages = []; this.images = []; this.page(); }
  page() { this.ops = []; this.pages.push(this.ops); return this; }
  // y is measured from the TOP of the page (easier for layouts)
  text(str, x, y, { size = 10, bold = false, color = '#172033', align = 'left', maxW } = {}) {
    let s = String(str ?? '');
    if (maxW) while (s.length > 1 && width(s, size, bold) > maxW) s = s.slice(0, -2) + '…';
    const w = width(s, size, bold);
    const xx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
    this.ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${hex(color)} rg ${xx.toFixed(2)} ${(this.H - y - size * 0.8).toFixed(2)} Td ${pdfStr(s)} Tj ET`);
    return w;
  }
  rect(x, y, w, h, { fill, stroke, lw = 0.6 } = {}) {
    this.ops.push(`${fill ? `${hex(fill)} rg ` : ''}${stroke ? `${hex(stroke)} RG ${lw} w ` : ''}${x.toFixed(2)} ${(this.H - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${fill && stroke ? 'B' : fill ? 'f' : 'S'}`);
  }
  line(x1, y1, x2, y2, { color = '#E2E5EC', lw = 0.6 } = {}) { this.ops.push(`${hex(color)} RG ${lw} w ${x1.toFixed(2)} ${(this.H - y1).toFixed(2)} m ${x2.toFixed(2)} ${(this.H - y2).toFixed(2)} l S`); }
  /** returns the drawn size, or null if the image type is not supported */
  image(buf, x, y, maxW, maxH) {
    let img = null;
    if (buf && buf[0] === 0xff && buf[1] === 0xd8) { const i = jpegInfo(buf); if (i) img = { w: i.w, h: i.h, jpeg: buf, comps: i.comps }; }
    else if (buf && buf.toString('ascii', 1, 4) === 'PNG') { try { img = pngDecode(buf); } catch { img = null; } }
    if (!img) return null;
    const sc = Math.min(maxW / img.w, maxH / img.h, 1e9);
    const dw = img.w * sc, dh = img.h * sc;
    const name = `Im${this.images.length + 1}`;
    this.images.push({ name, ...img });
    this.ops.push(`q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${x.toFixed(2)} ${(this.H - y - dh).toFixed(2)} cm /${name} Do Q`);
    return { w: dw, h: dh };
  }
  build() {
    const objs = [];
    const add = (s) => { objs.push(s); return objs.length; };
    const catalog = add(null), pagesId = add(null);
    const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const xobj = [];
    for (const im of this.images) {
      let id;
      if (im.jpeg) id = add({ dict: `<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /${im.comps === 1 ? 'DeviceGray' : im.comps === 4 ? 'DeviceCMYK' : 'DeviceRGB'} /BitsPerComponent 8 /Filter /DCTDecode${im.comps === 4 ? ' /Decode [1 0 1 0 1 0 1 0]' : ''}`, data: im.jpeg });
      else {
        let smask = '';
        if (im.alpha) { const sid = add({ dict: `<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode`, data: zlib.deflateSync(im.alpha) }); smask = ` /SMask ${sid} 0 R`; }
        id = add({ dict: `<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode${smask}`, data: zlib.deflateSync(im.rgb) });
      }
      xobj.push(`/${im.name} ${id} 0 R`);
    }
    const res = `<< /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >>${xobj.length ? ` /XObject << ${xobj.join(' ')} >>` : ''} >>`;
    const kids = [];
    for (const ops of this.pages) {
      const content = add({ dict: '<< /Filter /FlateDecode', data: zlib.deflateSync(Buffer.from(ops.join('\n'), 'latin1')) });
      kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${this.W} ${this.H}] /Resources ${res} /Contents ${content} 0 R >>`));
    }
    objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;
    const parts = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')];
    let off = parts[0].length;
    const xref = [];
    objs.forEach((o, i) => {
      xref.push(off);
      const b = typeof o === 'string' ? Buffer.from(`${i + 1} 0 obj\n${o}\nendobj\n`, 'latin1')
        : Buffer.concat([Buffer.from(`${i + 1} 0 obj\n${o.dict} /Length ${o.data.length} >>\nstream\n`, 'latin1'), o.data, Buffer.from('\nendstream\nendobj\n', 'latin1')]);
      parts.push(b); off += b.length;
    });
    parts.push(Buffer.from(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${xref.map((x) => `${String(x).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${off}\n%%EOF\n`, 'latin1'));
    return Buffer.concat(parts);
  }
}
