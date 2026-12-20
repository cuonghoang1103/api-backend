import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { CuaSoNhacChu } from './nhacChu/CuaSoNhacChu';
import './styles.css';
import './ui04.css';
import './ui048.css';
import { khoiDongUi04 } from './ui04';

khoiDongUi04();

createRoot(document.getElementById('goc')!).render(
  <StrictMode>
    {location.hash.startsWith('#/nhac-chu-cua-so') ? <CuaSoNhacChu /> : <App />}
  </StrictMode>,
);
