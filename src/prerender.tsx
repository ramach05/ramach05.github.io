import { renderToString } from 'react-dom/server';
import { App } from './App';
import { en } from './data/content.en';
import { ru } from './data/content.ru';
import type { Locale } from './data/types';
import { renderHead } from './head';

export function renderPage(locale: Locale) {
  const content = locale === 'ru' ? ru : en;
  return {
    lang: locale,
    head: renderHead(locale, content),
    markup: renderToString(<App locale={locale} content={content} />),
  };
}
