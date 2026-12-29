import { useCallback, useEffect, useRef, useState } from 'react';
import type { Locale, ProjectKey, SiteContent } from './data/types';
import { useTheme } from './hooks/useTheme';
import { useHeaderScroll } from './hooks/useHeaderScroll';
import { useReveal } from './hooks/useReveal';
import { useSpotlight } from './hooks/useSpotlight';
import { useSound } from './hooks/useSound';
import { Approach } from './components/Approach';
import { CaseDialog } from './components/CaseDialog';
import { Contact } from './components/Contact';
import { CursorFx } from './components/CursorFx';
import { Footer } from './components/Footer';
import { FxCanvas } from './components/FxCanvas';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { Sprite } from './components/Sprite';

interface AppProps {
  locale: Locale;
  content: SiteContent;
}

export function App({ locale, content }: AppProps) {
  const { theme, toggle } = useTheme();
  const { progressRef, scrolled, active } = useHeaderScroll();
  const mainRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  const [openKey, setOpenKey] = useState<ProjectKey | null>(null);

  useReveal();
  useSpotlight(mainRef);
  useSound();

  // Keep lang and data-locale in sync with the prerendered markup.
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.locale = locale;
  }, [locale]);

  const openCase = (key: ProjectKey, trigger: HTMLElement | null) => {
    triggerRef.current = trigger;
    setOpenKey(key);
  };

  const closeCase = useCallback(() => {
    setOpenKey(null);
  }, []);

  // Return focus to the trigger that opened the case.
  useEffect(() => {
    if (openKey) {
      wasOpen.current = true;
      return;
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      triggerRef.current?.focus();
    }
  }, [openKey]);

  const themeLabel = theme === 'light' ? content.theme.toDark : content.theme.toLight;

  return (
    <>
      <a className="skip" href="#top">
        {content.skip}
      </a>

      <Sprite />
      <FxCanvas theme={theme} />
      <CursorFx />
      <div className="backdrop" aria-hidden="true" />
      <div className="aura aura-a" aria-hidden="true" />
      <div className="aura aura-b" aria-hidden="true" />

      <Header
        content={content}
        themeLabel={themeLabel}
        scrolled={scrolled}
        active={active}
        progressRef={progressRef}
        onToggleTheme={toggle}
      />

      <main id="top" ref={mainRef}>
        <Hero content={content} locale={locale} />
        <Projects content={content} onOpenCase={openCase} />
        <Approach content={content} />
        <Contact content={content} locale={locale} />
      </main>

      <CaseDialog content={content} openKey={openKey} onClose={closeCase} />
      <Footer content={content} />
    </>
  );
}
