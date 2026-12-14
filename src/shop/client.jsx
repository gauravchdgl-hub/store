import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import App from './App.jsx';

const initial = window.__STATE__;
hydrateRoot(document.getElementById('root'), <App initial={initial} />);
// Meta / Google page view on first load
try { if (window.fbq) window.fbq('track', 'PageView'); } catch { /* */ }
// installable app (PWA): offline page + fast repeat visits
if ('serviceWorker' in navigator && location.protocol === 'https:') window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__ydInstall = e; window.dispatchEvent(new Event('yd-installable')); });
