import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import App from './App.jsx';

const initial = window.__STATE__;
hydrateRoot(document.getElementById('root'), <App initial={initial} />);
// Meta / Google page view on first load
try { if (window.fbq) window.fbq('track', 'PageView'); } catch { /* */ }
