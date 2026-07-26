import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

/**
 * Garantit un viewport mobile correct.
 *
 * La page HTML porte déjà la balise, mais l'app peut aussi être servie dans un
 * squelette fourni par l'hôte (page embarquée, artefact, aperçu). Sans balise,
 * un téléphone met en page sur 980 px virtuels puis réduit le tout : l'app
 * apparaît en miniature. On la pose donc au démarrage si elle manque.
 */
function ensureViewportMeta() {
  const content = 'width=device-width, initial-scale=1, viewport-fit=cover';
  let meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'viewport';
    document.head.appendChild(meta);
  }
  if (!meta.content.includes('device-width')) meta.content = content;
}

ensureViewportMeta();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
