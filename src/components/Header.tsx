import type { RefObject } from 'react';
import type { SiteContent } from '../data/types';
import { FlagEn, FlagRu, SunIcon } from './Icons';

interface HeaderProps {
  content: SiteContent;
  themeLabel: string;
  scrolled: boolean;
  active: string | null;
  progressRef: RefObject<HTMLElement | null>;
  onToggleTheme: () => void;
}

export function Header({ content, themeLabel, scrolled, active, progressRef, onToggleTheme }: HeaderProps) {
  const navItems = [
    { href: '#projects', label: content.nav.projects },
    { href: '#approach', label: content.nav.stack },
    { href: '#contact', label: content.nav.contact },
  ];

  return (
    <header className={scrolled ? 'bar is-scrolled' : 'bar'} id="bar">
      <div className="bar-inner">
        <a className="brand" href="#top" aria-label="Roman Kovalenko">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <defs>
              <linearGradient id="brand-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#5b6cff" />
                <stop offset="1" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="15" fill="url(#brand-bg)" />
            <path
              d="M25 21 L17 32 L25 43"
              fill="none"
              stroke="#fff"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M39 21 L47 32 L39 43"
              fill="none"
              stroke="#fff"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="brand-text">
            <strong>Roman Kovalenko</strong>
            <span>{content.role}</span>
          </span>
        </a>

        <nav className="nav" aria-label={content.nav.label}>
          {navItems.map((item) => (
            <a key={item.href} href={item.href} aria-current={active === item.href ? 'true' : undefined}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="tools">
          <button
            className="icon-btn"
            type="button"
            data-action="theme"
            aria-label={themeLabel}
            onClick={onToggleTheme}
          >
            <SunIcon />
          </button>
          <a
            className="control"
            href={content.localeLink.href}
            hrefLang={content.localeLink.hreflang}
            lang={content.localeLink.lang}
            data-action="locale"
          >
            {content.localeLink.lang === 'ru' ? <FlagRu /> : <FlagEn />}
            <span>{content.localeLink.label}</span>
          </a>
        </div>
      </div>
      <div className="progress" aria-hidden="true">
        <i ref={progressRef} />
      </div>
    </header>
  );
}
