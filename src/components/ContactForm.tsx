import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  CONTACT_EMAIL,
  FORM_ENDPOINT,
  FORM_KEY,
  FORM_REDIRECT,
  TELEGRAM_URL,
} from '../data/contact';
import type { Locale, SiteContent } from '../data/types';
import { CheckIcon } from './Icons';

type Status = 'idle' | 'sending' | 'success' | 'error';
type FieldKey = 'name' | 'email' | 'message' | 'consent';
type Errors = Partial<Record<FieldKey, string>>;

interface Draft {
  name: string;
  email: string;
  company: string;
  type: number;
  message: string;
}

const DRAFT_KEY = 'hub-contact-draft';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMPTY: Draft & { consent: boolean } = {
  name: '',
  email: '',
  company: '',
  type: 0,
  message: '',
  consent: false,
};

function readDraft(): Partial<Draft> {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return {};
    }
    const data = parsed as Record<string, unknown>;
    const draft: Partial<Draft> = {};
    if (typeof data.name === 'string') {
      draft.name = data.name.slice(0, 80);
    }
    if (typeof data.email === 'string') {
      draft.email = data.email.slice(0, 140);
    }
    if (typeof data.company === 'string') {
      draft.company = data.company.slice(0, 120);
    }
    if (typeof data.message === 'string') {
      draft.message = data.message.slice(0, 2000);
    }
    if (typeof data.type === 'number' && Number.isInteger(data.type) && data.type >= 0 && data.type <= 2) {
      draft.type = data.type;
    }
    return draft;
  } catch {
    return {};
  }
}

function saveDraft(draft: Draft) {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Private mode: the draft lasts until reload.
  }
}

function validate(state: Draft & { consent: boolean }, copy: SiteContent['contact']['form']): Errors {
  const errors: Errors = {};
  if (!state.name.trim()) {
    errors.name = copy.errors.name;
  }
  if (!EMAIL.test(state.email.trim())) {
    errors.email = copy.errors.email;
  }
  if (!state.message.trim()) {
    errors.message = copy.errors.message;
  }
  if (!state.consent) {
    errors.consent = copy.errors.consent;
  }
  return errors;
}

// Retry once: a dropped request should not cost a lead.
async function postForm(payload: Record<string, string>, alive: () => boolean) {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (!alive()) {
      throw new Error('Unmounted');
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 12_000);
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const data: unknown = await response.json().catch(() => null);
      const ok =
        typeof data === 'object' &&
        data !== null &&
        (data as { success?: unknown }).success === true;
      if (!response.ok || !ok) {
        throw new Error(`Form endpoint answered ${response.status}`);
      }
      return;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Form request failed');
    } finally {
      window.clearTimeout(timer);
    }
    if (attempt === 0 && alive()) {
      await new Promise((resolve) => window.setTimeout(resolve, 700));
    }
  }

  throw lastError ?? new Error('Form request failed');
}

/** Contact form: native POST without JS, fetch with a retry and a draft on top. */
export function ContactForm({ content, locale }: { content: SiteContent; locale: Locale }) {
  const copy = content.contact.form;
  const [state, setState] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const honeypot = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const alive = useRef(true);

  // Cancel a late response instead of setting state on a gone form.
  useEffect(() => {
    alive.current = true;
    // Native validation stays for the no-JS path and is off once React is live.
    if (formRef.current) {
      formRef.current.noValidate = true;
    }
    return () => {
      alive.current = false;
    };
  }, []);

  // The draft lives outside React: reading it during render would break hydration.
  useEffect(() => {
    const draft = readDraft();
    if (Object.keys(draft).length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState((current) => ({ ...current, ...draft }));
    }
  }, []);

  // Keep the draft between reloads, but never after a successful send.
  useEffect(() => {
    if (status === 'success') {
      return;
    }
    const timer = window.setTimeout(() => saveDraft(state), 300);
    return () => window.clearTimeout(timer);
  }, [state, status]);

  // Move focus to the confirmation so a screen reader announces it.
  useEffect(() => {
    if (status === 'success') {
      successRef.current?.focus();
    }
  }, [status]);

  const update = (key: 'name' | 'email' | 'company' | 'message') => (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { value } = event.target;
    setState((current) => ({ ...current, [key]: value }));
    if (key !== 'company' && errors[key]) {
      setErrors((current) => ({ ...current, [key]: undefined }));
    }
  };

  const onConsent = (event: ChangeEvent<HTMLInputElement>) => {
    const { checked } = event.target;
    setState((current) => ({ ...current, consent: checked }));
    if (checked) {
      setErrors((current) => ({ ...current, consent: undefined }));
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending') {
      return;
    }
    const nextErrors = validate(state, copy);
    setErrors(nextErrors);
    const first = (['name', 'email', 'message', 'consent'] as const).find(
      (key) => nextErrors[key],
    );
    if (first) {
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }
    if (honeypot.current?.checked) {
      setStatus('success');
      return;
    }

    setStatus('sending');
    try {
      await postForm(
        {
          access_key: FORM_KEY,
          subject: `Portfolio: ${state.name.trim()}`,
          from_name: 'Portfolio contact',
          name: state.name.trim(),
          email: state.email.trim(),
          company: state.company.trim() || 'Not specified',
          type: copy.types[state.type],
          message: state.message.trim(),
          consent: 'yes',
          locale,
          page: window.location.href,
        },
        () => alive.current,
      );
      if (!alive.current) {
        return;
      }
      setStatus('success');
      setState(EMPTY);
      setErrors({});
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        // Private mode: there is no draft to clear.
      }
      window.dispatchEvent(new CustomEvent('hub:bolt'));
    } catch {
      if (alive.current) {
        setStatus('error');
      }
    }
  };

  const body = [
    state.message.trim(),
    '',
    `Name: ${state.name.trim()}`,
    `Email: ${state.email.trim()}`,
    state.company.trim() ? `Company: ${state.company.trim()}` : '',
    `Type: ${copy.types[state.type]}`,
  ]
    .filter(Boolean)
    .join('\n');
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `Portfolio: ${state.name.trim() || 'message'}`,
  )}&body=${encodeURIComponent(body)}`;

  return (
    <section className="form-card" aria-labelledby="contact-form-title">
      <h3 id="contact-form-title">{copy.title}</h3>
      <p className="form-lead">{copy.lead}</p>

      {status === 'success' ? (
        <div className="form-success" role="status" tabIndex={-1} ref={successRef}>
          <span className="form-success-icon" aria-hidden="true">
            <CheckIcon />
          </span>
          <h4>{copy.successTitle}</h4>
          <p>{copy.successLead}</p>
          <a
            className="btn btn-ghost btn-sm"
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{copy.byTelegram}</span>
            <span className="sr-only">{content.actions.newTab}</span>
          </a>
        </div>
      ) : (
        <form
          className="form"
          action={FORM_ENDPOINT}
          method="post"
          ref={formRef}
          onSubmit={onSubmit}
          aria-busy={status === 'sending'}
        >
          <input type="hidden" name="access_key" value={FORM_KEY} />
          <input type="hidden" name="subject" value="Portfolio: new message" />
          <input type="hidden" name="from_name" value="Portfolio contact" />
          <input type="hidden" name="redirect" value={FORM_REDIRECT} />
          <input type="hidden" name="locale" value={locale} />
          <input
            className="form-hp"
            type="checkbox"
            name="botcheck"
            ref={honeypot}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <div className="form-row">
            <div className="field">
              <label htmlFor="contact-name">{copy.name}</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={80}
                required
                value={state.name}
                onChange={update('name')}
                aria-invalid={errors.name ? 'true' : undefined}
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
              />
              {errors.name && (
                <p className="field-error" id="contact-name-error">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="contact-email">{copy.email}</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                maxLength={140}
                required
                value={state.email}
                onChange={update('email')}
                aria-invalid={errors.email ? 'true' : undefined}
                aria-describedby={errors.email ? 'contact-email-error' : undefined}
              />
              {errors.email && (
                <p className="field-error" id="contact-email-error">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="field">
            <label htmlFor="contact-company">{copy.company}</label>
            <input
              id="contact-company"
              name="company"
              type="text"
              autoComplete="organization"
              maxLength={120}
              value={state.company}
              onChange={update('company')}
            />
          </div>

          <fieldset className="form-types">
            <legend>{copy.type}</legend>
            <div className="form-chips">
              {copy.types.map((label, index) => (
                <label className="form-chip" key={label}>
                  <input
                    type="radio"
                    name="type"
                    value={label}
                    checked={state.type === index}
                    onChange={() => setState((current) => ({ ...current, type: index }))}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <label htmlFor="contact-message">{copy.message}</label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              maxLength={2000}
              required
              value={state.message}
              onChange={update('message')}
              aria-invalid={errors.message ? 'true' : undefined}
              aria-describedby={
                errors.message ? 'contact-message-error contact-message-hint' : 'contact-message-hint'
              }
            />
            <p className="field-hint" id="contact-message-hint">
              {copy.messageHint}
            </p>
            {errors.message && (
              <p className="field-error" id="contact-message-error">
                {errors.message}
              </p>
            )}
          </div>

          <div className="form-consent">
            <input
              id="contact-consent"
              name="consent"
              type="checkbox"
              value="yes"
              checked={state.consent}
              onChange={onConsent}
              required
              aria-invalid={errors.consent ? 'true' : undefined}
              aria-describedby={errors.consent ? 'contact-consent-error' : undefined}
            />
            <label htmlFor="contact-consent">{copy.consent}</label>
          </div>
          {errors.consent && (
            <p className="field-error" id="contact-consent-error">
              {errors.consent}
            </p>
          )}

          <div className="form-actions">
            <button
              className="btn btn-primary form-submit"
              type="submit"
              disabled={status === 'sending'}
            >
              {status === 'sending' && <span className="form-spinner" aria-hidden="true" />}
              <span>{status === 'sending' ? copy.sending : copy.submit}</span>
            </button>
          </div>

          {status === 'error' && (
            <div className="form-error" role="alert">
              <strong>{copy.errorTitle}</strong>
              <p>{copy.errorLead}</p>
              <div className="form-fallback">
                <a className="btn btn-ghost btn-sm" href={mailto}>
                  {copy.byMail}
                </a>
                <a
                  className="btn btn-ghost btn-sm"
                  href={TELEGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{copy.byTelegram}</span>
                  <span className="sr-only">{content.actions.newTab}</span>
                </a>
              </div>
            </div>
          )}

          <p className="form-note">{copy.note}</p>
        </form>
      )}
    </section>
  );
}
