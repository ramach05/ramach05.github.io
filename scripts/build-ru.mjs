// Собирает ru/index.html из index.html и русских строк в словаре страницы.
// Тексты живут в одном месте: английские в разметке, русские в messages.ru.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const META_RU = {
  title: 'Roman Kovalenko — Senior фулстек-инженер',
  description:
    'Senior фулстек-инженер, больше пяти лет в продуктовых командах. Семь живых демо на React, Angular, Vue и Next.js: типизация от API до кнопки, тесты, всё работает прямо в браузере.',
  ogTitle: 'Roman Kovalenko — Senior фулстек-инженер',
  ogAlt: 'Roman Kovalenko, senior фулстек-инженер',
  jobTitle: 'Senior фулстек-инженер'
};

const LANGUAGE_LINK_RU = `          <a
            class="control"
            href="/"
            hreflang="en"
            lang="en"
          >
            <svg class="flag" viewBox="0 0 60 40" aria-hidden="true">
              <rect width="60" height="40" fill="#012169" />
              <path d="M0 0 L60 40 M60 0 L0 40" stroke="#fff" stroke-width="9" />
              <path d="M0 0 L60 40 M60 0 L0 40" stroke="#c8102e" stroke-width="4" />
              <rect x="24" width="12" height="40" fill="#fff" />
              <rect y="14" width="60" height="12" fill="#fff" />
              <rect x="27" width="6" height="40" fill="#c8102e" />
              <rect y="17" width="60" height="6" fill="#c8102e" />
            </svg>
            <span>English</span>
          </a>`;

/** Достаёт словарь сообщений из скрипта страницы. */
export function extractMessages(html) {
  const start = html.indexOf('var messages = {');
  if (start === -1) {
    throw new Error('messages block not found');
  }
  const end = html.indexOf('\n        };', start);
  if (end === -1) {
    throw new Error('messages block end not found');
  }
  // Срез обрывается перед закрывающей скобкой объекта, её добавляем сами.
  const literal = html.slice(start + 'var messages = '.length, end + 1) + '}';
  // Словарь пишем мы сами, поэтому оценка литерала в сборке безопасна.
  return new Function(`return ${literal}`)();
}

function escapeText(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttr(value) {
  return escapeText(value).replace(/"/g, '&quot;');
}

function lineIndent(html, index) {
  const lineStart = html.lastIndexOf('\n', index) + 1;
  const match = /^[ \t]*/.exec(html.slice(lineStart, index));
  return match ? match[0] : '';
}

/** Подставляет текст по data-i18n и сохраняет разметку вокруг. */
function replaceTextNodes(html, dict) {
  const pattern = /<([a-z0-9]+)([^>]*?)\bdata-i18n="([^"]+)"([^>]*)>([\s\S]*?)<\/\1\s*>/gi;
  return html.replace(pattern, (match, tag, before, key, after, inner, offset) => {
    const value = dict[key];
    if (value === undefined) {
      return match;
    }
    const indent = lineIndent(html, offset);
    const rendered =
      value.length > 60 ? `\n${indent}  ${escapeText(value)}\n${indent}` : escapeText(value);
    return `<${tag}${before}data-i18n="${key}"${after}>${rendered}</${tag}>`;
  });
}

/** Подставляет HTML по data-i18n-html: там есть em и ссылки. */
function replaceHtmlNodes(html, dict) {
  const pattern = /<([a-z0-9]+)([^>]*?)\bdata-i18n-html="([^"]+)"([^>]*)>([\s\S]*?)<\/\1\s*>/gi;
  return html.replace(pattern, (match, tag, before, key, after) => {
    const value = dict[key];
    if (value === undefined) {
      return match;
    }
    return `<${tag}${before}data-i18n-html="${key}"${after}>${value}</${tag}>`;
  });
}

/** Переписывает alt и aria-label, привязанные к словарю. */
function replaceAttributes(html, dict, marker, attribute) {
  const tagPattern = new RegExp(`<[a-z0-9]+[^>]*?${marker}="([^"]+)"[^>]*>`, 'gi');
  return html.replace(tagPattern, (tag, key) => {
    const value = dict[key];
    if (value === undefined) {
      return tag;
    }
    const attributePattern = new RegExp(`${attribute}="[^"]*"`, 'i');
    if (!attributePattern.test(tag)) {
      return tag;
    }
    return tag.replace(attributePattern, `${attribute}="${escapeAttr(value)}"`);
  });
}

function replaceOnce(html, from, to) {
  if (!html.includes(from)) {
    throw new Error(`pattern not found: ${from.slice(0, 60)}`);
  }
  return html.replace(from, to);
}

/** Собирает русскую страницу из английской. */
export function buildRu(html, dict = extractMessages(html)) {
  const ru = dict.ru;
  if (!ru) {
    throw new Error('ru locale missing in messages');
  }

  let out = html;

  out = replaceOnce(out, '<html lang="en" data-theme="dark" data-locale="en">', '<html lang="ru" data-theme="dark" data-locale="ru">');
  out = replaceOnce(out, '<title>Roman Kovalenko — Senior Fullstack Engineer</title>', `<title>${META_RU.title}</title>`);
  out = replaceOnce(
    out,
    'content="Senior fullstack engineer, 5+ years in product teams. Seven live demos of typed, tested web apps on React, Angular, Vue and Next.js, all running in the browser."',
    `content="${META_RU.description}"`
  );
  out = replaceOnce(out, '<link rel="canonical" href="https://ramach05.github.io/" />', '<link rel="canonical" href="https://ramach05.github.io/ru/" />');
  out = replaceOnce(out, 'content="https://ramach05.github.io/"', 'content="https://ramach05.github.io/ru/"');
  out = replaceOnce(out, '<meta property="og:title" content="Roman Kovalenko — Senior Fullstack Engineer" />', `<meta property="og:title" content="${META_RU.ogTitle}" />`);
  out = replaceOnce(
    out,
    'content="Seven live demos of typed, tested web apps: 3D racing, a finance dashboard, a service desk, a todo app, a catalog, a withdrawal flow and a fitness landing page."',
    `content="${ru['meta.ogDescription'] || META_RU.description}"`
  );
  out = replaceOnce(out, 'content="Roman Kovalenko, senior fullstack engineer"', `content="${META_RU.ogAlt}"`);

  out = replaceOnce(out, '"jobTitle": "Senior Fullstack Engineer"', `"jobTitle": "${META_RU.jobTitle}"`);
  out = replaceOnce(out, '"url": "https://ramach05.github.io/"', '"url": "https://ramach05.github.io/ru/"');

  const languageLink = /<a class="control" href="\/ru\/" hreflang="ru" lang="ru">[\s\S]*?<\/a>/;
  if (!languageLink.test(out)) {
    throw new Error('language link not found');
  }
  out = out.replace(languageLink, LANGUAGE_LINK_RU);

  out = replaceTextNodes(out, ru);
  out = replaceHtmlNodes(out, ru);
  out = replaceAttributes(out, ru, 'data-i18n-alt', 'alt');
  out = replaceAttributes(out, ru, 'data-i18n-label', 'aria-label');

  // Английский словарь на русской странице не нужен: он только тянет вес.
  const enStart = out.indexOf('\n          en: {');
  const ruStart = out.indexOf('\n          ru: {');
  if (enStart !== -1 && ruStart > enStart) {
    out = out.slice(0, enStart) + out.slice(ruStart);
  }

  return out;
}

const isCli = process.argv[1] && process.argv[1].endsWith('build-ru.mjs');

if (isCli) {
  const source = readFileSync(join(root, 'index.html'), 'utf8');
  const result = buildRu(source);
  const target = join(root, 'ru');
  mkdirSync(target, { recursive: true });
  writeFileSync(join(target, 'index.html'), result);
  console.log('ru/index.html written:', result.length, 'bytes');
}
