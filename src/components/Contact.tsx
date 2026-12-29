import { useCopyEmail } from '../hooks/useCopyEmail';
import {
  CONTACT_EMAIL,
  GITHUB_PROFILE,
  LINKEDIN_URL,
  TELEGRAM_URL,
} from '../data/contact';
import type { Locale, SiteContent } from '../data/types';
import { ContactForm } from './ContactForm';
import { CopyIcon, MailIcon } from './Icons';

export function Contact({ content, locale }: { content: SiteContent; locale: Locale }) {
  const { status, copy } = useCopyEmail(CONTACT_EMAIL, content.contact.copied);

  return (
    <section className="contact reveal" id="contact" aria-labelledby="contact-title">
      <div className="contact-info">
        <h2 id="contact-title">{content.contact.title}</h2>
        <p className="contact-lead">{content.contact.lead}</p>

        <dl className="contact-facts">
          {content.contact.facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>

        <div className="contact-links">
          <div className="contact-primary">
            <a className="btn btn-primary contact-mail" href={`mailto:${CONTACT_EMAIL}`}>
              <MailIcon />
              <span>{CONTACT_EMAIL}</span>
            </a>
            <button
              className="btn btn-ghost contact-copy"
              type="button"
              data-action="copy-email"
              aria-label={content.contact.copy}
              title={content.contact.copy}
              onClick={copy}
            >
              <CopyIcon />
            </button>
          </div>
          <div className="contact-social">
            <a
              className="btn btn-ghost"
              href={TELEGRAM_URL}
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
              href={LINKEDIN_URL}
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
              href={GITHUB_PROFILE}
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
      </div>

      <ContactForm content={content} locale={locale} />
    </section>
  );
}
