import { GITHUB_PROFILE, SITE_REPO } from '../data/contact';
import type { SiteContent } from '../data/types';

export function Footer({ content }: { content: SiteContent }) {
  return (
    <footer>
      <div className="footer-inner">
        <p>{content.footer.note}</p>
        <p className="footer-built">{content.footer.built}</p>
        <div className="footer-links">
          <a href={GITHUB_PROFILE} target="_blank" rel="noopener noreferrer">
            <span>{content.footer.profile}</span>
            <span className="sr-only">{content.actions.newTab}</span>
          </a>
          <a href={SITE_REPO} target="_blank" rel="noopener noreferrer">
            <span>{content.footer.source}</span>
            <span className="sr-only">{content.actions.newTab}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
