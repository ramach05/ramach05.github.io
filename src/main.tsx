import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { en } from './data/content.en';
import { ru } from './data/content.ru';
import type { Locale } from './data/types';
import './styles/index.css';

const locale: Locale = /^\/ru(\/|$)/.test(window.location.pathname) ? 'ru' : 'en';
const content = locale === 'ru' ? ru : en;
const container = document.getElementById('root');

if (container) {
  const tree = (
    <StrictMode>
      <App locale={locale} content={content} />
    </StrictMode>
  );

  // Static pages ship prerendered markup, the dev server serves an empty root.
  if (container.hasChildNodes()) {
    hydrateRoot(container, tree);
  } else {
    createRoot(container).render(tree);
  }
}
