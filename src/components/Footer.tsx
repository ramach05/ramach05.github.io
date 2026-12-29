import type { SiteContent } from '../data/types';

export function Footer({ content }: { content: SiteContent }) {
  return (
    <footer>
      <div className="footer-inner">
        <p>{content.footer.note}</p>
        <div className="footer-links">
          <a href="https://github.com/ramach05/ramach05" target="_blank" rel="noopener noreferrer">
            <span>{content.footer.profile}</span>
            <span className="sr-only">{content.actions.newTab}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
