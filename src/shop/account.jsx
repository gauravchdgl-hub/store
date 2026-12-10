// Account page in the Desi Store theme design: OTP sign-in (email code, mobile SMS via Firebase, Google) + dashboard.
import React, { useEffect, useRef, useState } from 'react';
import { Icon, Crumbs, Html, asset, pic, useApp, api, ProductCard } from './ui.jsx';
import { OrderTracking } from './pages.jsx';
import { ReviewsPane, PaymentsPane, SettingsPane, HelpPane } from './account-more.jsx';
import { OPEN, SALE, TO_SHIP, IN_TRANSIT, CLOSED } from '../shared/order-status.js';

const FB = 'https://www.gstatic.com/firebasejs/11.10.0/'; // Fraud Defense (SMS defense) needs web SDK 11+
let fbReady = null;
function loadScript(src) { return new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => bad(new Error('Could not load ' + src)); document.head.appendChild(s); }); }
function firebase(cfg) {
  if (!fbReady) fbReady = loadScript(FB + 'firebase-app-compat.js').then(() => loadScript(FB + 'firebase-auth-compat.js')).then(() => { if (!window.firebase.apps.length) window.firebase.initializeApp(cfg); return window.firebase; });
  return fbReady;
}
// customers get a plain message; the exact Firebase reason goes to the browser console (and Admin → Settings → Login → Check Firebase)
const fbError = (e, kind = '') => {
  const c = e && e.code ? e.code : '';
  if (c) console.warn('[Firebase sign-in]', c, e.message);
  const alt = kind === 'google' ? 'Please sign in with your e-mail or mobile number instead.' : 'Please sign in with your e-mail instead.';
  if (c.includes('invalid-phone')) return 'This mobile number is not valid – check the country code.';
  if (c.includes('too-many-requests') || c.includes('quota')) return 'Too many attempts – please wait a few minutes.';
  if (c.includes('invalid-verification-code')) return 'Wrong code – please check and try again.';
  if (c.includes('code-expired')) return 'The code has expired – please request a new one.';
  if (c.includes('unauthorized-domain')) return `${kind === 'google' ? 'Google' : 'Mobile'} sign-in is not available on this website yet. ${alt}`;
  if (c.includes('popup-blocked')) return 'Your browser blocked the Google window – please allow pop-ups and try again.';
  if (c.includes('network-request-failed')) return 'No connection – please check your internet and try again.';
  if (c.includes('captcha') || c.includes('app-not-authorized') || c.includes('billing')) return `Mobile sign-in is not available right now. ${alt}`;
  if (c.includes('account-exists-with-different-credential')) return 'You already have an account with this e-mail – please sign in with your e-mail code.';
  if (c.includes('popup-closed') || c.includes('cancelled-popup')) return '';
  if (c.includes('operation-not-allowed') || c.includes('admin-restricted-operation')) return `${kind === 'google' ? 'Google' : 'Mobile'} sign-in is not available right now. ${alt}`;
  return 'Sign-in did not work – please try again.';
};
const countryCodes = (s) => String(s || '').split(',').map((x) => x.split(':').map((y) => y.trim())).filter((x) => x[1]).map(([iso, code]) => ({ iso: iso.toUpperCase(), code }));

function OtpBoxes({ value, onChange, bad, onDone }) {
  const refs = useRef([]);
  const set = (i, v) => {
    const d = v.replace(/\D/g, '');
    if (!d) { const n = value.split(''); n[i] = ''; onChange(n.join('').slice(0, 6)); return; }
    const arr = value.padEnd(6, ' ').split('');
    d.split('').forEach((ch, k) => { if (i + k < 6) arr[i + k] = ch; });
    const nv = arr.join('').replace(/ /g, '').slice(0, 6);
    onChange(nv);
    const next = Math.min(i + d.length, 5); refs.current[next] && refs.current[next].focus();
    if (nv.length === 6) setTimeout(() => onDone(nv), 50);
  };
  return (
    <div className={`ya-otp${bad ? ' is-bad' : ''}`}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} type="text" inputMode="numeric" maxLength={6} autoComplete={i ? 'off' : 'one-time-code'} aria-label={`Digit ${i + 1}`} className={value[i] ? 'is-filled' : ''} value={value[i] || ''}
          onChange={(e) => set(i, e.target.value)} onKeyDown={(e) => { if (e.key === 'Backspace' && !value[i] && i) refs.current[i - 1].focus(); }} autoFocus={i === 0} />
      ))}
    </div>
  );
}

function Tel({ codes, cc, setCc, phone, setPhone, id }) {
  const onInput = (v) => {
    if (/^(\+|00)/.test(v.trim())) {
      const d = v.trim().replace(/^00/, '').replace(/\D/g, '');
      const best = [...codes].sort((a, b) => b.code.length - a.code.length).find((c) => d.startsWith(c.code.replace(/\D/g, '')) && d.length > c.code.replace(/\D/g, '').length);
      if (best) { setCc(codes.findIndex((c) => c === best) >= 0 && codes[cc]?.code === best.code ? cc : codes.indexOf(best)); setPhone(d.slice(best.code.replace(/\D/g, '').length)); return; }
    }
    setPhone(v.replace(/[^\d\s-]/g, ''));
  };
  return (
    <div className="ya-inp ya-inp-tel">
      <select aria-label="Country code" value={cc} onChange={(e) => setCc(Number(e.target.value))}>{codes.map((c, i) => <option key={i} value={i}>{c.iso} {c.code}</option>)}</select>
      <input id={id} type="tel" placeholder="Mobile number (or paste +code number)" autoComplete="tel" inputMode="numeric" value={phone} onChange={(e) => onInput(e.target.value)} required />
    </div>
  );
}

// ---------------- signed out ----------------
function SignIn({ page }) {
  const { layout, query } = useApp();
  const a = layout.auth || {};
  const codes = countryCodes(a.countries);
  const startCc = Math.max(0, codes.findIndex((c) => c.iso === layout.ctx.country));
  const [mode, setMode] = useState(page.mode === 'register' ? 'up' : 'in');
  const [tab, setTab] = useState(a.email ? 'email' : 'phone');
  const [email, setEmail] = useState('');
  const [cc, setCc] = useState(startCc);
  const [phone, setPhone] = useState('');
  const [err, setErr] = useState('');
  const [modal, setModal] = useState(null); // { step:'code'|'busy'|'name', kind:'email'|'phone', to }
  const [code, setCode] = useState('');
  const [bad, setBad] = useState(false);
  const [timer, setTimer] = useState(0);
  const [names, setNames] = useState({ first_name: '', last_name: '' });
  const confirmRef = useRef(null);
  const recaptchaRef = useRef(null);
  const back = query.return && query.return.startsWith('/') && !query.return.startsWith('//') ? query.return : '/account';
  useEffect(() => { if (!timer) return; const t = setTimeout(() => setTimer(timer - 1), 1000); return () => clearTimeout(t); }, [timer]);

  const done = () => { location.href = back; };
  const sendEmail = async (e) => {
    e && e.preventDefault(); setErr('');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Please enter a valid email address.');
    setModal({ step: 'busy', kind: 'email', to: email, msg: 'Sending your code…' });
    const r = await api('/auth/email/start', { email });
    if (r.error) { setModal(null); return setErr(r.error); }
    setCode(''); setBad(false); setTimer(30); setModal({ step: 'code', kind: 'email', to: email });
  };
  const sendSms = async (e) => {
    e && e.preventDefault(); setErr('');
    const num = `${codes[cc]?.code || ''}${phone.replace(/\D/g, '').replace(/^0+/, '')}`;
    if (phone.replace(/\D/g, '').length < 6) return setErr('Please enter your mobile number.');
    setModal({ step: 'busy', kind: 'phone', to: num, msg: 'Sending SMS…' });
    try {
      const fb = await firebase(a.firebase);
      if (!recaptchaRef.current) recaptchaRef.current = new fb.auth.RecaptchaVerifier('ya-recaptcha', { size: 'invisible' });
      confirmRef.current = await fb.auth().signInWithPhoneNumber(num, recaptchaRef.current);
      setCode(''); setBad(false); setTimer(30); setModal({ step: 'code', kind: 'phone', to: num });
    } catch (x) {
      setModal(null); setErr(fbError(x, 'phone'));
      try { recaptchaRef.current && recaptchaRef.current.clear(); } catch { /* */ } recaptchaRef.current = null;
    }
  };
  const verify = async (c) => {
    const v = c || code;
    if (v.length !== 6) return setBad(true);
    const extra = mode === 'up' ? names : {};
    setModal({ ...modal, step: 'busy', msg: 'Checking the code…' });
    if (modal.kind === 'email') {
      const r = await api('/auth/email/verify', { email: modal.to, code: v, ...extra });
      if (r.error) { setBad(true); setModal({ ...modal, step: 'code', err: r.error }); return; }
      return done();
    }
    try {
      const cred = await confirmRef.current.confirm(v);
      const idToken = await cred.user.getIdToken();
      const r = await api('/auth/firebase', { idToken, ...extra });
      if (r.error) { setModal({ ...modal, step: 'code', err: r.error }); return; }
      try { await window.firebase.auth().signOut(); } catch { /* */ }
      done();
    } catch (x) { setBad(true); setModal({ ...modal, step: 'code', err: fbError(x, 'phone') }); }
  };
  const finishGoogle = async (user) => {
    setModal({ step: 'busy', kind: 'google', msg: 'Signing you in…' });
    const r = await api('/auth/firebase', { idToken: await user.getIdToken(), ...(mode === 'up' ? names : {}) });
    if (r.error) { setModal(null); return setErr(r.error); }
    try { await window.firebase.auth().signOut(); } catch { /* our own session cookie is what counts */ }
    done();
  };
  // coming back from a Google redirect (used when the pop-up was blocked)
  useEffect(() => {
    let wanted = false; try { wanted = sessionStorage.getItem('yd_g_redirect') === '1'; sessionStorage.removeItem('yd_g_redirect'); } catch { /* */ }
    if (!wanted || !a.firebase) return;
    firebase(a.firebase).then((fb) => fb.auth().getRedirectResult()).then((res) => { if (res && res.user) finishGoogle(res.user); }).catch((x) => { const m = fbError(x, 'google'); if (m) setErr(m); });
  }, []);
  const google = async () => {
    setErr('');
    let fb;
    try {
      fb = await firebase(a.firebase);
      const prov = new fb.auth.GoogleAuthProvider();
      prov.setCustomParameters({ prompt: 'select_account' });
      try {
        const res = await fb.auth().signInWithPopup(prov);
        await finishGoogle(res.user);
      } catch (x) {
        if (/popup-blocked|operation-not-supported-in-this-environment/.test(x.code || '')) { try { sessionStorage.setItem('yd_g_redirect', '1'); } catch { /* */ } await fb.auth().signInWithRedirect(prov); return; }
        throw x;
      }
    } catch (x) { setModal(null); const m = fbError(x, 'google'); if (m) setErr(m); }
  };
  const resend = () => (modal.kind === 'email' ? sendEmail() : sendSms());
  const store = layout.store;
  return (
    <div className="yd ya">
      <div className="yd-wrap">
        <div className="ya-auth">
          <div className="ya-shell">
            <aside className="ya-aside ya-aside2">
              <a href="/" className="ya-aside-logo"><img src={pic(store.logo) || asset('yd-logo.png')} alt={store.name} width="757" height="254" /></a>
              <span className="ya-aside-tag">A TASTE OF HOME</span>
              <h2 className="ya-aside-h">Welcome to<span>{store.name}</span></h2>
              <p className="ya-aside-p">Your trusted store for authentic Indian groceries, brands and daily essentials – delivered worldwide.</p>
              <div className="ya-coupon">
                <span className="ya-coupon-ic"><Icon name="gift" size={22} /></span>
                <div className="ya-coupon-t"><small>10% OFF your first order – use code</small><b>WELCOME10</b></div>
                <button type="button" className="ya-coupon-btn" onClick={() => navigator.clipboard && navigator.clipboard.writeText('WELCOME10')}><Icon name="copy" size={16} /> Copy</button>
              </div>
              <div className="ya-aside-art"><img src={asset('yd-login-art.jpg')} alt="" width="808" height="385" /></div>
              <ul className="ya-feats">{[['truck', 'International Shipping'], ['shield', '100% Genuine Products'], ['box', 'Easy Returns'], ['support', 'Dedicated Support']].map(([i, t]) => <li key={t}><Icon name={i} size={34} /><span>{t}</span></li>)}</ul>
            </aside>
            <div className="ya-panel">
              <div className="ya-acct-tabs" role="tablist" aria-label="Account">
                <button type="button" className={mode === 'in' ? 'is-on' : ''} aria-selected={mode === 'in'} onClick={() => setMode('in')}>Sign In</button>
                <button type="button" className={mode === 'up' ? 'is-on' : ''} aria-selected={mode === 'up'} onClick={() => setMode('up')}>Create Account</button>
              </div>
              <h1 className="ya-panel-h">{mode === 'in' ? 'Sign In to Your Account' : 'Create Your Account'}</h1>
              <p className="ya-panel-p">{mode === 'in' ? 'Get a one-time code (OTP) to securely sign in.' : 'Enter your email or mobile – we’ll send a one-time code and create your account.'}</p>
              {mode === 'up' ? <div className="ya-namerow"><div className="ya-inp"><Icon name="user" size={20} /><input placeholder="First name" value={names.first_name} onChange={(e) => setNames({ ...names, first_name: e.target.value })} autoComplete="given-name" /></div><div className="ya-inp"><input placeholder="Last name" value={names.last_name} onChange={(e) => setNames({ ...names, last_name: e.target.value })} autoComplete="family-name" /></div></div> : null}
              {a.email && a.phone ? (
                <div className="ya-seg" role="tablist" aria-label="Sign-in method">
                  <button type="button" role="tab" aria-selected={tab === 'email'} className={tab === 'email' ? 'is-on' : ''} onClick={() => { setTab('email'); setErr(''); }}><Icon name="mail" size={20} /><span>Email</span></button>
                  <button type="button" role="tab" aria-selected={tab === 'phone'} className={tab === 'phone' ? 'is-on' : ''} onClick={() => { setTab('phone'); setErr(''); }}><Icon name="phone" size={20} /><span>Mobile</span></button>
                </div>
              ) : null}
              {a.email ? (
                <form className={`ya-form${tab === 'email' ? ' is-on' : ''}`} onSubmit={sendEmail} noValidate>
                  <label className="ya-lbl" htmlFor="ya-email">Email address</label>
                  <div className="ya-inp"><Icon name="mail" size={20} /><input id="ya-email" type="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
                  {err && tab === 'email' ? <p className="ya-err" role="alert">{err}</p> : null}
                  <button type="submit" className="ya-btn ya-btn-orange">Send OTP <Icon name="arrow" size={18} /></button>
                  <p className="ya-hint"><Icon name="info" size={16} /> New here? Your account is created automatically.</p>
                </form>
              ) : null}
              {a.phone ? (
                <form className={`ya-form${tab === 'phone' || !a.email ? ' is-on' : ''}`} onSubmit={sendSms} noValidate>
                  <label className="ya-lbl" htmlFor="ya-phone">Mobile number</label>
                  <Tel codes={codes} cc={cc} setCc={setCc} phone={phone} setPhone={setPhone} id="ya-phone" />
                  {err && tab === 'phone' ? <p className="ya-err" role="alert">{err}</p> : null}
                  <button type="submit" className="ya-btn ya-btn-orange">Send OTP <Icon name="arrow" size={18} /></button>
                  <p className="ya-hint"><Icon name="info" size={16} /> We'll text you a 6-digit code to verify your number.</p>
                </form>
              ) : null}
              {a.google ? <><div className="ya-or"><span>or</span></div>
                <button type="button" className="ya-google" onClick={google}><svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>Continue with Google</button>
                {err && tab !== 'email' && tab !== 'phone' ? <p className="ya-err">{err}</p> : null}</> : null}
              {!a.email && !a.phone ? <p className="ya-err">Sign-in is not set up yet.</p> : null}
              <p className="ya-secure"><Icon name="lock" size={16} /> Secure &amp; OTP-based login. No password to remember.</p>
              <div className="ya-legal"><p>By continuing you agree to our <a href="/pages/terms-of-service">Terms</a> and <a href="/pages/privacy-policy">Privacy Policy</a>.</p></div>
              <div id="ya-recaptcha" />
            </div>
          </div>
        </div>
      </div>
      {modal ? (
        <div className="ya-modal">
          <div className="ya-modal-shade" onClick={() => setModal(null)} />
          <div className="ya-modal-box" role="dialog" aria-modal="true">
            <button type="button" className="ya-modal-x" aria-label="Close" onClick={() => setModal(null)}><Icon name="close" size={20} /></button>
            {modal.step === 'busy' ? <div className="ya-step ya-step-busy is-on"><span className="ya-spin" aria-hidden="true" /><p className="ya-step-p">{modal.msg || 'Please wait…'}</p></div> : null}
            {modal.step === 'code' ? (
              <form className="ya-step is-on" onSubmit={(e) => { e.preventDefault(); verify(); }} noValidate>
                <span className="ya-step-ic"><Icon name="lock" size={30} /></span>
                <h2>Enter verification code</h2>
                <p className="ya-step-p">Sent by {modal.kind === 'email' ? 'email' : 'SMS'} to <b>{modal.to}</b> <button type="button" className="ya-link" onClick={() => setModal(null)}>Change</button></p>
                <OtpBoxes value={code} onChange={(v) => { setCode(v); setBad(false); }} bad={bad} onDone={verify} />
                {modal.err ? <p className="ya-err" role="alert">{modal.err}</p> : null}
                <button type="submit" className="ya-btn ya-btn-orange">Verify &amp; Continue</button>
                <p className="ya-resend">{timer ? <span>Resend code in <b>{timer}</b>s</span> : <button type="button" className="ya-link" onClick={resend}>Resend code</button>}</p>
              </form>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

// ---------------- signed in ----------------
const ST = { new: ['Order received', 'is-proc'], pending: ['Awaiting payment', 'is-proc'], confirmed: ['Confirmed', 'is-proc'], processing: ['Processing', 'is-proc'], packed: ['Packed', 'is-proc'], shipped: ['Shipped', 'is-ship'], out_for_delivery: ['Out for delivery', 'is-ship'], delivered: ['Delivered', 'is-ok'], cancelled: ['Cancelled', 'is-cancel'], refunded: ['Refunded', 'is-cancel'], failed: ['Payment failed', 'is-cancel'] };
const cur = (o, v) => `${o.currency} ${Number(v || 0).toFixed(2)}`;
const thumb = (src, w = 160) => (src ? (/cdn\.shopify/.test(src) ? `${src}${src.includes('?') ? '&' : '?'}width=${w}` : src) : '');
const fmtDate = (d) => { const t = new Date(String(d || '').replace(' ', 'T') + 'Z'); return isNaN(t) ? String(d || '').slice(0, 10) : t.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
const FILTERS = [['all', 'All'], ['open', 'In progress'], ['delivered', 'Delivered'], ['closed', 'Cancelled / Refunded']];
const inFilter = (o, f) => f === 'all' || (f === 'open' && OPEN.includes(o.status)) || (f === 'delivered' && o.status === 'delivered') || (f === 'closed' && CLOSED.includes(o.status));

function OrderRow({ o, open }) {
  const [label, cls] = ST[o.status] || [o.statusLabel, 'is-proc'];
  const n = (o.items || []).reduce((s, i) => s + i.qty, 0);
  const view = (e) => { if (open) { e.preventDefault(); open(o.number); } };
  return (
    <li className="ya-r" data-st={cls}>
      <span className="ya-r-imgs">{(o.items || []).slice(0, 2).map((i, k) => (i.image ? <img key={k} src={thumb(i.image, 120)} alt="" loading="lazy" /> : null))}</span>
      <span className="ya-r-info"><b>Order {o.number}</b><small>{String(o.created_at).slice(0, 10)} <i>|</i> {n} Item{n !== 1 ? 's' : ''}</small></span>
      <b className="ya-r-total">{cur(o, o.total)}</b>
      <span className={`ya-dot ${cls}`}>{o.track && !['cancelled', 'refunded'].includes(o.status) ? o.track : label}</span>
      <a className={`ya-btn ${cls === 'is-ok' || cls === 'is-cancel' ? 'ya-btn-line' : 'ya-btn-orange'} ya-btn-sm`} href={open ? `#order/${o.number}` : `/orders/${o.token}`} onClick={view}>{cls === 'is-ok' || cls === 'is-cancel' ? 'View Details' : <><Icon name="truck" size={16} /> Track Order</>}</a>
    </li>
  );
}

function AddressText({ a }) {
  return <address className="yac-addr-txt"><b>{`${a.first_name || ''} ${a.last_name || ''}`.trim()}</b>{a.company ? <span>{a.company}</span> : null}<span>{a.address1}{a.address2 ? `, ${a.address2}` : ''}</span><span>{[a.city, a.province, a.zip].filter(Boolean).join(', ')}</span><span>{a.country}</span>{a.phone ? <span>{a.phone}</span> : null}</address>;
}

/** Buy again: put the order's items back in the cart */
function useReorder() {
  const { cart } = useApp();
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const run = async (number) => {
    setBusy(number); setMsg('');
    const r = await api('/account/reorder', { number });
    setBusy('');
    if (r.error) return setMsg(r.error);
    await cart.refresh();
    location.href = '/cart';
  };
  return { busy, msg, run };
}

function OrderDetail({ o, page, back, reorder, startReturn }) {
  const [label, cls] = ST[o.status] || [o.statusLabel, 'is-proc'];
  const [ship, setShip] = useState(null);
  const tracked = [...SALE].includes(o.status);
  useEffect(() => { if (tracked) api('/track/refresh', { token: o.token }).then((r) => setShip(r.shipments || [])); }, [o.number]);
  const rets = (page.returns || []).filter((r) => r.number === o.number);
  const n = (o.items || []).reduce((s, i) => s + i.qty, 0);
  return (
    <section className="ya-pane">
      <a className="yac-back" href="#orders" onClick={(e) => { e.preventDefault(); back(); }}><Icon name="arrowleft" size={18} /> All orders</a>
      <div className="yac-od-head">
        <div><h1>Order {o.number}</h1><p>Placed on {fmtDate(o.created_at)} · {n} item{n !== 1 ? 's' : ''}</p></div>
        <span className={`ya-dot ${cls}`}>{o.track && tracked ? o.track : label}</span>
      </div>
      <div className="yac-od-actions">
        <button type="button" className="ya-btn ya-btn-orange" disabled={reorder.busy === o.number} onClick={() => reorder.run(o.number)}><Icon name="repeat" size={18} /> {reorder.busy === o.number ? 'Adding…' : 'Buy again'}</button>
        {o.ret?.ok && !rets.some((r) => ['requested', 'approved'].includes(r.status)) ? <button type="button" className="ya-btn ya-btn-line" onClick={() => startReturn(o)}><Icon name="returns" size={18} /> Request a return</button> : null}
        <a className="ya-btn ya-btn-line" href={`/orders/${o.token}`}><Icon name="doc" size={18} /> Order status page</a>
        <a className="ya-btn ya-btn-line" href={`/invoice/${o.token}`} target="_blank" rel="noopener"><Icon name="doc" size={18} /> {o.invoice_number ? 'Invoice' : 'Order summary'}</a>
        <a className="ya-btn ya-btn-line" href={`/invoice/${o.token}.pdf?dl=1`}><Icon name="download" size={18} /> PDF</a>
        <a className="ya-btn ya-btn-line" href={`/pages/contact?order=${encodeURIComponent(o.number)}`}><Icon name="support" size={18} /> Get help</a>
      </div>
      {reorder.msg ? <p className="ya-err">{reorder.msg}</p> : null}
      {rets.map((r) => <div key={r.id} className="ya-card yac-od-ret"><Icon name="returns" size={22} /><div><b>Return #{r.id} – {r.statusLabel}</b><small>{r.items.map((i) => `${i.qty}× ${i.title}`).join(', ')} · {r.reason}</small>{r.reply ? <p>{r.reply}</p> : null}</div></div>)}
      {tracked ? <div className="yac-od-track">{!ship ? <div className="ya-card yac-od-load">Loading tracking…</div> : ship.length || TO_SHIP.includes(o.status) ? <OrderTracking page={{ order: { status: o.status }, token: o.token, shipments: ship }} /> : <div className={`ya-card yac-od-state${o.status === 'delivered' ? ' is-ok' : ''}`}><span><Icon name={o.status === 'delivered' ? 'checkcircle' : 'truck'} size={26} /></span><div><b>{o.status === 'delivered' ? 'Delivered' : 'On its way'}</b><p>{o.status === 'delivered' ? 'Your order was delivered. Something wrong? You can request a return from this page.' : 'Your parcel has shipped. Tracking details will appear here as soon as the delivery partner scans it.'}</p></div></div>}</div> : null}
      <div className="yac-od-grid">
        <div className="ya-card yac-od-items">
          <h2>Items</h2>
          <ul>{(o.items || []).map((i) => <li key={i.id}>
            <span className="yac-od-img">{i.image ? <img src={thumb(i.image)} alt="" loading="lazy" /> : null}<em>{i.qty}</em></span>
            <span className="yac-od-name">{i.handle ? <a href={`/products/${i.handle}`}>{i.title}</a> : <b>{i.title}</b>}{i.variant_title ? <small>{i.variant_title}</small> : null}<small>{i.qty} × {cur(o, i.price)}</small></span>
            <b>{cur(o, i.total)}</b>
          </li>)}</ul>
          <dl className="yac-od-sum">
            <div><dt>Subtotal</dt><dd>{cur(o, o.subtotal)}</dd></div>
            {Number(o.discount) > 0 ? <div className="is-disc"><dt>Discount{o.discount_code ? ` (${o.discount_code})` : ''}</dt><dd>− {cur(o, o.discount)}</dd></div> : null}
            <div><dt>Shipping</dt><dd>{Number(o.shipping) ? cur(o, o.shipping) : 'FREE'}</dd></div>
            {Number(o.tax) ? <div><dt>{o.tax_included ? 'Including tax' : 'Tax'}</dt><dd>{cur(o, o.tax)}</dd></div> : null}
            <div className="is-total"><dt>Total</dt><dd>{cur(o, o.total)}</dd></div>
          </dl>
        </div>
        <aside className="yac-od-side">
          <div className="ya-card"><h2><Icon name="pin" size={20} /> Shipping address</h2>{o.address?.address1 ? <AddressText a={o.address} /> : <p className="yac-muted">No address on this order.</p>}</div>
          <div className="ya-card"><h2><Icon name="info" size={20} /> Order info</h2><dl className="yac-od-info"><div><dt>Status</dt><dd>{label}</dd></div><div><dt>Date</dt><dd>{fmtDate(o.created_at)}</dd></div><div><dt>Returns</dt><dd>{o.ret?.ok ? `Until ${fmtDate(o.ret.until)}` : o.ret?.why || '—'}</dd></div></dl></div>
        </aside>
      </div>
    </section>
  );
}

function ReturnForm({ o, page, done, cancel }) {
  const [sel, setSel] = useState(() => Object.fromEntries((o.items || []).map((i) => [i.id, 0])));
  const [reason, setReason] = useState(page.returnReasons?.[0] || 'Other');
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    const items = Object.entries(sel).filter(([, q]) => q > 0).map(([id, qty]) => ({ id: Number(id), qty }));
    if (!items.length) return setErr('Choose at least one item to return.');
    setBusy(true);
    const r = await api('/account/return', { number: o.number, items, reason, note });
    setBusy(false);
    if (r.error) return setErr(r.error);
    done();
  };
  return (
    <section className="ya-pane">
      <a className="yac-back" href="#orders" onClick={(e) => { e.preventDefault(); cancel(); }}><Icon name="arrowleft" size={18} /> Back to order</a>
      <div className="ya-phead"><div><h1>Request a return</h1><p>Order {o.number} · return window until {fmtDate(o.ret?.until)}</p></div></div>
      <form className="ya-card yac-retform" onSubmit={submit}>
        <h2>Which items?</h2>
        <ul className="yac-ret-items">{(o.items || []).map((i) => <li key={i.id}>
          <span className="yac-od-img">{i.image ? <img src={thumb(i.image)} alt="" loading="lazy" /> : null}</span>
          <span className="yac-od-name"><b>{i.title}</b>{i.variant_title ? <small>{i.variant_title}</small> : null}<small>Bought: {i.qty}</small></span>
          <span className="yac-qty"><button type="button" aria-label="Less" onClick={() => setSel({ ...sel, [i.id]: Math.max(0, sel[i.id] - 1) })}><Icon name="minus" size={16} /></button><b>{sel[i.id]}</b><button type="button" aria-label="More" onClick={() => setSel({ ...sel, [i.id]: Math.min(i.qty, sel[i.id] + 1) })}><Icon name="plus" size={16} /></button></span>
        </li>)}</ul>
        <label className="ya-fld"><span>Reason <i>*</i></span><span className="ya-inp"><select value={reason} onChange={(e) => setReason(e.target.value)}>{(page.returnReasons || []).map((r) => <option key={r}>{r}</option>)}</select></span></label>
        <label className="ya-fld"><span>Tell us more (optional)</span><span className="ya-inp yac-inp-area"><textarea rows="3" value={note} onChange={(e) => setNote(e.target.value)} placeholder="E.g. the jar arrived cracked – photos help, you can send them to support." /></span></label>
        {err ? <p className="ya-err">{err}</p> : null}
        <div className="ya-prof2-btns"><button className="ya-btn ya-btn-orange" disabled={busy}>{busy ? 'Sending…' : 'Submit request'}</button><button type="button" className="ya-btn ya-btn-line" onClick={cancel}>Cancel</button></div>
      </form>
    </section>
  );
}

const EMPTY_ADDR = { first_name: '', last_name: '', company: '', address1: '', address2: '', city: '', province: '', zip: '', country: '', phone: '' };
function Addresses({ page }) {
  const { layout } = useApp();
  const [list, setList] = useState(page.addresses || []);
  const [edit, setEdit] = useState(null); // address being edited / added
  const [def, setDef] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const call = async (body) => { setErr(''); setBusy(true); const r = await api('/account/address', body); setBusy(false); if (r.error) { setErr(r.error); return false; } setList(r.addresses); return true; };
  const open = (a) => { setEdit(a ? { ...a } : { ...EMPTY_ADDR, country: layout.ctx.country, first_name: layout.customer.first_name, last_name: layout.customer.last_name, phone: layout.customer.phone }); setDef(!!a?.default); setErr(''); };
  const save = async (e) => { e.preventDefault(); if (await call({ action: 'save', address: edit, makeDefault: def })) setEdit(null); };
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.value });
  const F = (k, l, req, ac) => <label className="ya-fld"><span>{l}{req ? <i> *</i> : null}</span><span className="ya-inp"><input value={edit[k] || ''} onChange={set(k)} required={req} autoComplete={ac} /></span></label>;
  if (edit) return (
    <section className="ya-pane">
      <a className="yac-back" href="#addresses" onClick={(e) => { e.preventDefault(); setEdit(null); }}><Icon name="arrowleft" size={18} /> Addresses</a>
      <div className="ya-phead"><div><h1>{edit.id ? 'Edit address' : 'Add a new address'}</h1><p>Used to fill in checkout for you.</p></div></div>
      <form className="ya-card yac-addr-form" onSubmit={save}>
        <label className="ya-fld"><span>Country <i>*</i></span><span className="ya-inp"><select value={edit.country} onChange={set('country')} required autoComplete="country">{layout.countries.some((c) => c.code === edit.country) ? null : <option value={edit.country}>{edit.country || 'Choose…'}</option>}{layout.countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></span></label>
        <div className="yac-frow">{F('first_name', 'First name', true, 'given-name')}{F('last_name', 'Last name', false, 'family-name')}</div>
        {F('company', 'Company (optional)', false, 'organization')}
        {F('address1', 'Address', true, 'address-line1')}
        {F('address2', 'Apartment, suite, etc. (optional)', false, 'address-line2')}
        <div className="yac-frow yac-frow3">{F('city', 'City', true, 'address-level2')}{F('province', 'State / Province', false, 'address-level1')}{F('zip', 'ZIP / Postal code', true, 'postal-code')}</div>
        {F('phone', 'Phone', false, 'tel')}
        <label className="yac-chk"><input type="checkbox" checked={def} onChange={(e) => setDef(e.target.checked)} /> Set as default address</label>
        {err ? <p className="ya-err">{err}</p> : null}
        <div className="ya-prof2-btns"><button className="ya-btn ya-btn-navy2" disabled={busy}>{busy ? 'Saving…' : 'Save address'}</button><button type="button" className="ya-btn ya-btn-line" onClick={() => setEdit(null)}>Cancel</button></div>
      </form>
    </section>
  );
  return (
    <section className="ya-pane">
      <div className="ya-phead"><div><h1>Addresses</h1><p>Save your delivery addresses for a faster checkout.</p></div><button type="button" className="ya-btn ya-btn-orange" onClick={() => open(null)}><Icon name="plus" size={18} /> Add address</button></div>
      {err ? <p className="ya-err">{err}</p> : null}
      {list.length ? <div className="yac-addr-grid">{list.map((a) => <div key={a.id} className={`ya-card yac-addr${a.default ? ' is-default' : ''}`}>
        {a.default ? <span className="yac-addr-badge"><Icon name="checkcircle" size={14} /> Default</span> : null}
        <AddressText a={a} />
        <div className="yac-addr-act">
          <button type="button" onClick={() => open(a)}><Icon name="edit" size={16} /> Edit</button>
          {!a.default ? <button type="button" disabled={busy} onClick={() => call({ action: 'default', id: a.id })}>Set default</button> : null}
          <button type="button" className="is-del" disabled={busy} onClick={() => { if (confirm('Delete this address?')) call({ action: 'delete', id: a.id }); }}><Icon name="trash" size={16} /> Delete</button>
        </div>
      </div>)}</div> : <div className="ya-card yd-dash-empty"><Icon name="pin" size={36} /><p>No saved addresses yet. Your first order's address is saved automatically.</p><button type="button" className="ya-btn ya-btn-orange" onClick={() => open(null)}>Add address</button></div>}
    </section>
  );
}

function Returns({ page, open }) {
  const list = page.returns || [];
  const can = page.orders.filter((o) => o.ret?.ok);
  return (
    <section className="ya-pane">
      <div className="ya-phead"><div><h1>Returns</h1><p>{page.returnsDays ? `You can ask for a return up to ${page.returnsDays} days after delivery.` : 'Contact support to return an item.'}</p></div></div>
      {list.length ? <div className="ya-card"><ul className="yac-ret-list">{list.map((r) => <li key={r.id}>
        <span className="yac-ret-ic"><Icon name="returns" size={22} /></span>
        <span className="ya-r-info"><b>Return #{r.id} · Order {r.number}</b><small>{fmtDate(r.created_at)} · {r.items.map((i) => `${i.qty}× ${i.title}`).join(', ')}</small>{r.reply ? <small className="yac-ret-reply">{r.reply}</small> : null}</span>
        <span className={`ya-dot ${r.status === 'refunded' || r.status === 'received' ? 'is-ok' : r.status === 'rejected' ? 'is-cancel' : 'is-proc'}`}>{r.statusLabel}</span>
        <a className="ya-btn ya-btn-line ya-btn-sm" href={`#order/${r.number}`} onClick={(e) => { e.preventDefault(); open(r.number); }}>View order</a>
      </li>)}</ul></div> : <div className="ya-card yd-dash-empty"><Icon name="returns" size={36} /><p>You have no returns.</p></div>}
      {can.length ? <div className="ya-card"><h2 className="yac-h2">Eligible orders</h2><ul className="ya-rlist">{can.map((o) => <OrderRow key={o.number} o={o} open={open} />)}</ul></div> : null}
    </section>
  );
}

function WishlistPane() {
  const { wishlist } = useApp();
  const [items, setItems] = useState(null);
  useEffect(() => {
    (async () => {
      const out = [];
      for (const h of wishlist.list) { const r = await api(`/page?path=/products/${encodeURIComponent(h)}`); if (r.product) { const v = r.variants.find((x) => x.id === r.selected) || r.variants[0]; out.push({ id: r.product.id, handle: h, title: r.product.title, image: r.product.images[0]?.url, price: v.price, compare: v.compare, variantId: v.id, available: v.available }); } }
      setItems(out);
    })();
  }, [wishlist.list.join(',')]);
  return (
    <section className="ya-pane">
      <div className="ya-phead"><div><h1>My Wishlist</h1><p>Products you saved for later.</p></div></div>
      {!items ? <div className="ya-card">Loading…</div> : items.length ? <div className="yd-plp-grid yac-wish-grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <div className="ya-card yd-dash-empty"><Icon name="heart" size={36} /><p>Your wishlist is empty – tap the ♡ on any product.</p><a className="ya-btn ya-btn-orange" href="/collections/all">Start Shopping</a></div>}
    </section>
  );
}

const TAB_NAMES = { dashboard: 'Dashboard', orders: 'My Orders', track: 'Track Order', addresses: 'Addresses', returns: 'Returns', profile: 'My Profile', wishlist: 'My Wishlist', reviews: 'My Reviews', payments: 'Payments', settings: 'Notifications & Security', help: 'Help Center' };
function Dashboard({ page }) {
  const { layout, wishlist, navigate } = useApp();
  const c = layout.customer;
  const [tab, setTab] = useState('dashboard');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [prof, setProf] = useState({ first_name: c.first_name, last_name: c.last_name, email: c.email });
  const [msg, setMsg] = useState('');
  const [track, setTrack] = useState('');
  const [notice, setNotice] = useState('');
  const reorder = useReorder();
  useEffect(() => {
    const read = () => { const h = decodeURIComponent(location.hash.slice(1)); if (h && (TAB_NAMES[h] || /^(order|return)\//.test(h))) setTab(h); else if (!h) setTab('dashboard'); };
    read(); window.addEventListener('hashchange', read); return () => window.removeEventListener('hashchange', read);
  }, []);
  const go = (t) => { if (t === 'logout') { api('/account/logout', {}).then(() => { location.href = '/'; }); return; } setTab(t); setNotice(''); history.pushState(null, '', `#${t}`); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const openOrder = (n) => go(`order/${n}`);
  const ini = ((c.first_name || '')[0] || '') + ((c.last_name || '')[0] || '') || (c.email || 'Y')[0].toUpperCase();
  const transit = page.orders.filter((o) => [...TO_SHIP, ...IN_TRANSIT].includes(o.status)).length;
  const openReturns = (page.returns || []).filter((r) => ['requested', 'approved'].includes(r.status)).length;
  const tabs = [['dashboard', 'Dashboard', 'homefill'], ['orders', 'My Orders', 'box'], ['track', 'Track Order', 'truck'], ['addresses', 'Addresses', 'pin'], ['returns', 'Returns', 'returns'], ['wishlist', 'My Wishlist', 'heart'], ['reviews', 'My Reviews', 'star'], ['payments', 'Payments', 'wallet'], ['profile', 'My Profile', 'user'], ['settings', 'Notifications & Security', 'lock'], ['help', 'Help Center', 'support']];
  const saveProf = async (e) => { e.preventDefault(); const r = await api('/account/profile', prof); setMsg(r.error || 'Saved ✓'); if (!r.error) setTimeout(() => location.reload(), 600); };
  const list = page.orders.filter((o) => (!q || o.number.toLowerCase().includes(q.toLowerCase()) || (o.items || []).some((i) => i.title.toLowerCase().includes(q.toLowerCase()))) && inFilter(o, tab === 'orders' ? filter : 'all'));
  const orderNo = tab.startsWith('order/') || tab.startsWith('return/') ? tab.split('/')[1] : '';
  const current = orderNo ? page.orders.find((o) => o.number === orderNo) : null;
  const navTab = orderNo ? (tab.startsWith('return/') ? 'returns' : 'orders') : tab;
  const crumb = current ? `Order ${current.number}` : TAB_NAMES[tab] || 'Dashboard';
  const defAddr = (page.addresses || []).find((a) => a.default);
  return (
    <div className="yd ya"><div className="yd-wrap">
      <nav className="yd-crumbs ya-crumbs" aria-label="Breadcrumb"><a href="/"><Icon name="home" size={16} /> Home</a><span>›</span><a href="#dashboard" onClick={(e) => { e.preventDefault(); go('dashboard'); }}>My Account</a><span>›</span><b className="is-current">{crumb}</b></nav>
      <div className="ya-dash">
        <aside className="ya-side">
          <div className="ya-card ya-side-card">
            <div className="ya-me"><span className="ya-me-av">{ini.toUpperCase()}</span><div className="ya-me-txt"><b>Hi, {c.first_name || 'there'}</b><small>{c.email || c.phone}</small></div><a className="ya-me-edit" href="#profile" onClick={(e) => { e.preventDefault(); go('profile'); }} aria-label="Edit profile"><Icon name="edit" size={18} /></a></div>
            <nav className="ya-nav">
              {tabs.map(([k, l, i]) => <a key={k} href={`#${k}`} className={navTab === k ? 'is-on' : ''} onClick={(e) => { e.preventDefault(); go(k); }}><Icon name={i} size={22} /><span>{l}</span>{k === 'wishlist' ? <em className="ya-nav-badge">{wishlist.count}</em> : k === 'returns' && openReturns ? <em className="ya-nav-badge">{openReturns}</em> : null}</a>)}
              <a href="#logout" className="ya-nav-out" onClick={(e) => { e.preventDefault(); go('logout'); }}><Icon name="logout" size={22} /><span>Logout</span></a>
            </nav>
          </div>
          <div className="ya-card ya-help"><span className="ya-help-ic"><Icon name="support" size={28} /></span><div><b>Need Help?</b><p>Get quick support for your orders, returns or any query.</p><a className="ya-btn ya-btn-line" href="/pages/contact">Contact Support <Icon name="arrow" size={16} /></a></div></div>
        </aside>
        <div className="ya-main">
          {notice ? <div className="yac-notice"><Icon name="checkcircle" size={20} /> {notice}</div> : null}
          {orderNo && !current ? <section className="ya-pane"><div className="ya-card yd-dash-empty"><Icon name="box" size={36} /><p>We couldn't find that order in your account.</p><button type="button" className="ya-btn ya-btn-orange" onClick={() => go('orders')}>My Orders</button></div></section> : null}
          {current && tab.startsWith('order/') ? <OrderDetail o={current} page={page} back={() => go('orders')} reorder={reorder} startReturn={(o) => go(`return/${o.number}`)} /> : null}
          {current && tab.startsWith('return/') ? (current.ret?.ok && !(page.returns || []).some((r) => r.number === current.number && ['requested', 'approved'].includes(r.status)) ? <ReturnForm o={current} page={page} cancel={() => go(`order/${current.number}`)} done={() => { location.hash = 'returns'; location.reload(); }} /> : <section className="ya-pane"><div className="ya-card yd-dash-empty"><Icon name="returns" size={36} /><p>{current.ret?.ok ? 'There is already an open return for this order – see its status on the order page.' : current.ret?.why || 'This order cannot be returned online.'}</p><button type="button" className="ya-btn ya-btn-line" onClick={() => go(`order/${current.number}`)}>Back to order</button></div></section>) : null}
          {tab === 'dashboard' ? (
            <section className="ya-pane">
              {!c.first_name || !c.phone ? <div className="ya-complete"><Icon name="user" size={26} /><div><b>Complete your profile</b><p>{!c.first_name ? 'Add your name so we can greet you. ' : ''}{!c.phone ? 'Add your mobile number for delivery updates.' : ''}</p></div><button type="button" className="ya-btn ya-btn-line" onClick={() => go('profile')}>Update profile</button></div> : null}
              <div className="ya-banner" style={{ '--ya-banner': `url('${asset('yd-account-banner.png')}')` }}><h1>My Account Dashboard</h1><p>Manage your orders, track deliveries, update your details and more — all in one place.</p></div>
              {!page.orders.length ? <div className="ya-welcome"><span className="ya-coupon-ic"><Icon name="gift" size={24} /></span><div className="ya-welcome-t"><b>10% OFF your first order – use code <em>WELCOME10</em></b><small>Valid on your first order only · applied at checkout</small></div><button type="button" className="ya-coupon-btn" onClick={() => navigator.clipboard && navigator.clipboard.writeText('WELCOME10')}><Icon name="copy" size={16} /> Copy code</button></div> : null}
              <div className="ya-stats">
                <a href="#orders" className="ya-stat" onClick={(e) => { e.preventDefault(); go('orders'); }}><i><Icon name="box" size={32} /></i><div><b>{page.orders.length}</b><span>Total Orders</span></div></a>
                <a href="#track" className="ya-stat" onClick={(e) => { e.preventDefault(); go('track'); }}><i><Icon name="truck" size={32} /></i><div><b>{transit}</b><span>In Transit</span></div></a>
                <a href="#wishlist" className="ya-stat" onClick={(e) => { e.preventDefault(); go('wishlist'); }}><i><Icon name="heart" size={32} /></i><div><b>{wishlist.count}</b><span>Wishlist Items</span></div></a>
                <a href="/collections/all" className="ya-stat"><i><Icon name="percent" size={32} /></i><div><b>WELCOME10</b><span>Your Offer</span></div></a>
              </div>
              <div className="ya-dgrid">
                <div className="ya-card ya-recent"><div className="ya-bhead"><h2>Recent Orders</h2>{page.orders.length ? <a href="#orders" onClick={(e) => { e.preventDefault(); go('orders'); }}>View All Orders <Icon name="arrow" size={16} /></a> : null}</div>
                  {page.orders.length ? <ul className="ya-rlist">{page.orders.slice(0, 3).map((o) => <OrderRow key={o.number} o={o} open={openOrder} />)}</ul> : <div className="yd-dash-empty"><Icon name="box" size={36} /><p>You haven't placed any orders yet.</p><a className="ya-btn ya-btn-orange" href="/collections/all">Start Shopping</a></div>}</div>
                <div className="yac-dcol">
                  <div className="ya-card ya-live"><h2 className="ya-live-h"><Icon name="truck" size={24} /> Live Order Tracking</h2>
                    <div className="ya-live-body"><form className="ya-live-form" onSubmit={(e) => { e.preventDefault(); const o = page.orders.find((x) => x.number.toUpperCase() === track.trim().toUpperCase().replace('#', '')); if (o) openOrder(o.number); else go('track'); }}><input type="text" placeholder={`Enter Order Number (e.g. ${page.orders[0]?.number || 'DS1234'})`} aria-label="Order number" value={track} onChange={(e) => setTrack(e.target.value)} required /><button className="ya-btn ya-btn-orange">Track</button></form></div></div>
                  <div className="ya-card yac-defaddr"><div className="ya-bhead"><h2><Icon name="pin" size={20} /> Default address</h2><a href="#addresses" onClick={(e) => { e.preventDefault(); go('addresses'); }}>{defAddr ? 'Manage' : 'Add'} <Icon name="arrow" size={16} /></a></div>{defAddr ? <AddressText a={defAddr} /> : <p className="yac-muted">No address saved yet.</p>}</div>
                </div>
              </div>
            </section>
          ) : null}
          {tab === 'orders' || tab === 'track' ? (
            <section className="ya-pane">
              <div className="ya-phead"><div><h1>{tab === 'orders' ? 'My Orders' : 'Track Order'}</h1><p>{tab === 'orders' ? 'View and manage all your orders.' : 'Track your order status in real time.'}</p></div></div>
              <div className="ya-card ya-orders">
                <div className="ya-osearch"><Icon name="search" size={18} /><input type="search" placeholder="Search by order number or product…" aria-label="Search orders" value={q} onChange={(e) => setQ(e.target.value)} /></div>
                {tab === 'orders' && page.orders.length ? <div className="yac-chips" role="tablist">{FILTERS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={filter === k} className={filter === k ? 'is-on' : ''} onClick={() => setFilter(k)}>{l} <em>{page.orders.filter((o) => inFilter(o, k)).length}</em></button>)}</div> : null}
                {list.length ? <ul className="ya-rlist">{(tab === 'track' ? list.filter((o) => OPEN.includes(o.status)) : list).map((o) => <OrderRow key={o.number} o={o} open={openOrder} />)}</ul> : <div className="yd-dash-empty"><Icon name="box" size={36} /><p>{page.orders.length ? 'No orders match.' : "You haven't placed any orders yet."}</p><a className="ya-btn ya-btn-orange" href="/collections/all">Start Shopping</a></div>}
              </div>
            </section>
          ) : null}
          {tab === 'addresses' ? <Addresses page={page} /> : null}
          {tab === 'returns' ? <Returns page={page} open={openOrder} /> : null}
          {tab === 'profile' ? (
            <section className="ya-pane">
              <div className="ya-phead"><div><h1>My Profile</h1><p>Manage your personal information and account details.</p></div></div>
              <div className="ya-card ya-prof2">
                <div className="ya-prof-av"><span className="ya-me-av ya-me-av-lg">{ini.toUpperCase()}</span>{page.since ? <small>Customer since {fmtDate(page.since)}</small> : null}</div>
                <form className="ya-prof2-form" onSubmit={saveProf}>
                  <label className="ya-fld"><span>First Name <i>*</i></span><span className="ya-inp"><input value={prof.first_name} onChange={(e) => setProf({ ...prof, first_name: e.target.value })} required autoComplete="given-name" /></span></label>
                  <label className="ya-fld"><span>Last Name</span><span className="ya-inp"><input value={prof.last_name} onChange={(e) => setProf({ ...prof, last_name: e.target.value })} autoComplete="family-name" /></span></label>
                  <label className="ya-fld"><span>Email Address</span><span className={`ya-inp${c.email ? ' is-ro' : ''}`}><input value={prof.email} readOnly={!!c.email} onChange={(e) => setProf({ ...prof, email: e.target.value })} placeholder="Add your email" /></span>{c.email ? <small>Your sign-in email.</small> : null}</label>
                  <label className="ya-fld"><span>Phone Number</span><span className="ya-inp is-ro"><input value={c.phone} readOnly placeholder="Not added" /></span>{c.phone ? <small className="is-ok"><Icon name="check" size={14} /> Verified</small> : <small>Sign in once with your mobile number to add it.</small>}</label>
                  {msg ? <p className={msg.includes('✓') ? 'ya-hint' : 'ya-err'}>{msg}</p> : null}
                  <div className="ya-prof2-btns"><button type="submit" className="ya-btn ya-btn-navy2">Update Profile</button><a className="ya-btn ya-btn-line" href="#dashboard" onClick={(e) => { e.preventDefault(); go('dashboard'); }}>Cancel</a></div>
                </form>
              </div>
            </section>
          ) : null}
          {tab === 'wishlist' ? <WishlistPane /> : null}
          {tab === 'reviews' ? <ReviewsPane page={page} /> : null}
          {tab === 'payments' ? <PaymentsPane page={page} /> : null}
          {tab === 'settings' ? <SettingsPane page={page} customer={c} /> : null}
          {tab === 'help' ? <HelpPane page={page} /> : null}
        </div>
      </div>
    </div></div>
  );
}

export default function Account({ page }) {
  const { layout } = useApp();
  return layout.customer ? <Dashboard page={page} /> : <SignIn page={page} />;
}
