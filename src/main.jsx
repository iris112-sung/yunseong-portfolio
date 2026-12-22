import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './style.css';
import './theme.css';
import './portfolio.css';

// Only a reload of the landing page restarts the intro. Keep incoming links
// and normal history traversal independent of the browser's reload position.
const navigation = performance.getEntriesByType('navigation')[0];
const home = !location.hash.startsWith('#/projects/') && !location.hash.startsWith('#/reviews');
if (navigation?.type === 'reload' && home) {
  const restoration = history.scrollRestoration;
  history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  window.scrollTo({ top: 0, behavior: 'instant' });
  window.addEventListener('pageshow', () => {
    requestAnimationFrame(() => { history.scrollRestoration = restoration; });
  }, { once: true });
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
