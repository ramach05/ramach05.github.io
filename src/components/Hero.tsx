import { useGithubStats } from '../hooks/useGithubStats';
import { experienceYears, projectCount, stacksTotal, testsTotal } from '../data/projects';
import type { Locale, SiteContent } from '../data/types';
import { ArrowDownIcon, ExternalIcon } from './Icons';

function plural(count: number, forms: readonly [string, string, string], locale: Locale): string {
  if (locale === 'ru') {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) {
      return forms[0];
    }
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return forms[1];
    }
    return forms[2];
  }
  return count === 1 ? forms[0] : forms[2];
}

interface LiveStatProps {
  tile: 'repos' | 'stars';
  count: number | null;
  label: readonly [string, string, string];
  locale: Locale;
}

/** Live GitHub tile: the skeleton fills the exact slot of the number it replaces. */
function LiveStat({ tile, count, label, locale }: LiveStatProps) {
  return (
    <>
      <dt data-stat={tile}>
        {count === null ? (
          <span className="skeleton" aria-hidden="true">
            {'00'}
          </span>
        ) : (
          count
        )}
      </dt>
      <dd data-stat-label={tile} className={count === null ? 'is-pending' : undefined}>
        {count === null ? label[2] : plural(count, label, locale)}
      </dd>
    </>
  );
}

export function Hero({ content, locale }: { content: SiteContent; locale: Locale }) {
  const { data: github, failed } = useGithubStats();

  return (
    <section className="hero">
      <h1>Roman Kovalenko</h1>
      <p className="eyebrow">
        <span className="dot" aria-hidden="true" />
        <span>{content.hero.eyebrow}</span>
      </p>
      <p className="tagline">{content.hero.tagline}</p>
      <p className="lead">{content.hero.lead}</p>
      <div className="cta">
        <a className="btn btn-primary" href="#projects">
          <span>{content.cta.projects}</span>
          <ArrowDownIcon />
        </a>
        <a
          className="btn btn-ghost"
          href="https://github.com/ramach05"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>github.com/ramach05</span>
          <ExternalIcon />
          <span className="sr-only">{content.actions.newTab}</span>
        </a>
      </div>
      <dl className="stats" aria-busy={!github && !failed}>
        <div>
          <dt data-stat="years">{experienceYears}+</dt>
          <dd>{content.stats.years}</dd>
        </div>
        <div>
          <dt data-stat="demos">{projectCount}</dt>
          <dd>{content.stats.demos}</dd>
        </div>
        <div>
          <dt data-stat="stacks">{stacksTotal}</dt>
          <dd>{content.stats.stacks}</dd>
        </div>
        <div>
          <dt data-stat="tests">{testsTotal}</dt>
          <dd>{content.stats.tests}</dd>
        </div>
        <div data-live-tile="repos" hidden={failed}>
          <LiveStat
            tile="repos"
            count={github ? github.repos : null}
            label={content.stats.repos}
            locale={locale}
          />
        </div>
        <div data-live-tile="stars" hidden={failed}>
          <LiveStat
            tile="stars"
            count={github ? github.stars : null}
            label={content.stats.stars}
            locale={locale}
          />
        </div>
      </dl>
    </section>
  );
}
