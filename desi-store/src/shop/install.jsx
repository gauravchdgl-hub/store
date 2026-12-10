// "Get the app" chip (Android/Chrome install prompt; iPhone: Share → Add to Home Screen)
import React, { useEffect, useState } from 'react';
import { Icon } from './ui.jsx';

export default function InstallApp() {
  const [show, setShow] = useState(false);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    let off = false; try { off = localStorage.getItem('yd_noapp') === '1' || matchMedia('(display-mode: standalone)').matches || navigator.standalone; } catch { /* */ }
    if (off || innerWidth > 989) return;
    const on = () => setShow(true);
    if (window.__ydInstall) on();
    window.addEventListener('yd-installable', on);
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
    let t; if (isIos) { t = setTimeout(() => { setIos(true); setShow(true); }, 20000); }
    return () => { window.removeEventListener('yd-installable', on); clearTimeout(t); };
  }, []);
  if (!show) return null;
  const close = () => { setShow(false); try { localStorage.setItem('yd_noapp', '1'); } catch { /* */ } };
  const install = async () => { const e = window.__ydInstall; if (!e) return; e.prompt(); await e.userChoice.catch(() => null); window.__ydInstall = null; close(); };
  return (
    <div className="yd-getapp" role="dialog" aria-label="Install our app">
      <img src="/t/app-192.png?v=ds2" alt="" width="40" height="40" />
      <div><b>Get the Desi Store app</b><small>{ios ? 'Tap Share, then “Add to Home Screen”' : 'Faster shopping, order updates'}</small></div>
      {ios ? null : <button type="button" className="yd-getapp-btn" onClick={install}>Install</button>}
      <button type="button" className="yd-getapp-x" onClick={close} aria-label="Close"><Icon name="close" size={16} /></button>
    </div>
  );
}
