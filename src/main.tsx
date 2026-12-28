/* Punto de entrada React 19 + Vite para Suite_Clinica_MSK_ICS.html */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './data/initCatalog';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
