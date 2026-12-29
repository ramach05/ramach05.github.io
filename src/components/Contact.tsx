import { useCopyEmail } from '../hooks/useCopyEmail';
import type { SiteContent } from '../data/types';
import { CopyIcon, MailIcon } from './Icons';

const EMAIL = 'mrroman6552@gmail.com';

export function Contact({ content }: { content: SiteContent }) {
  const { status, copy } = useCopyEmail(EMAIL, content.contact.copied);

  return (
    <section className="contact spot reveal" id="contact" aria-labelledby="contact-title">
      <h2 id="contact-title">{content.contact.title}</h2>
      <p>{content.contact.lead}</p>
      <div className="contact-links">
        <a className="btn btn-primary contact-mail" href={`mailto:${EMAIL}`}>
          <MailIcon />
          <span>{EMAIL}</span>
        </a>
        <button
          className="btn btn-ghost contact-copy"
          type="button"
          data-action="copy-email"
          aria-label={content.contact.copy}
          onClick={copy}
        >
          <CopyIcon />
          <span>{content.contact.copy}</span>
        </button>
        <div className="contact-social">
          <a
            className="btn btn-ghost"
            href="https://t.me/ramach05"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <use href="#icon-telegram" />
            </svg>
            <span>Telegram</span>
            <span className="sr-only">{content.actions.newTab}</span>
          </a>
          <a
            className="btn btn-ghost"
            href="https://www.linkedin.com/in/ramach05/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <use href="#icon-linkedin" />
            </svg>
            <span>LinkedIn</span>
            <span className="sr-only">{content.actions.newTab}</span>
          </a>
          <a
            className="btn btn-ghost"
            href="https://github.com/ramach05"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <use href="#icon-github" />
            </svg>
            <span>GitHub</span>
            <span className="sr-only">{content.actions.newTab}</span>
          </a>
        </div>
      </div>
      <p className="copy-status" role="status" data-copy-status>
        {status}
      </p>
    </section>
  );
}
