import '@fontsource/ma-shan-zheng';
import '@fontsource/long-cang';
import '@fontsource/zhi-mang-xing';
import '@fontsource/zcool-kuaile';
import '@fontsource/liu-jian-mao-cao';
import '@fontsource/caveat/400.css';
import '@fontsource/caveat/500.css';
import './styles/tokens.css';
import './styles/scrapbook.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore SW registration failure on unsupported/restricted origins
    });
  });
}
