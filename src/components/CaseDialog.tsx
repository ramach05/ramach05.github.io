import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { projects } from '../data/projects';
import type { ProjectKey, SiteContent } from '../data/types';
import { CloseIcon, NextIcon, PrevIcon } from './Icons';

const NO_SHOTS: readonly string[] = [];

interface CaseDialogProps {
  content: SiteContent;
  openKey: ProjectKey | null;
  onClose: () => void;
}

/** Project case: the native dialog traps focus and dims the page. */
export function CaseDialog({ content, openKey, onClose }: CaseDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const shotRef = useRef<HTMLImageElement>(null);
  const swipeStart = useRef(0);
  const [index, setIndex] = useState(0);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const project = projects.find((item) => item.key === openKey) ?? null;
  const copy = project ? content.projects[project.key] : null;
  const shots = project?.shots ?? NO_SHOTS;
  const alts = copy?.gallery ?? NO_SHOTS;
  const src = shots[index] ?? '';
  const loaded = src !== '' && loadedSrc === src;

  // Open the native dialog on the selected case.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (openKey && !dialog.open) {
      setIndex(0);
      dialog.showModal();
      document.documentElement.classList.add('is-locked');
    } else if (!openKey && dialog.open) {
      dialog.close();
    }
  }, [openKey]);

  // Closing comes from Esc and from the button, and both share one path.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    const handleClose = () => {
      document.documentElement.classList.remove('is-locked');
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  // Preload the neighbouring shot so paging never waits for the network.
  useEffect(() => {
    if (shots.length < 2) {
      return;
    }
    const next = shots[(index + 1) % shots.length];
    if (next !== src) {
      new Image().src = next;
    }
  }, [index, shots, src]);

  const step = (delta: number) => {
    if (shots.length < 2) {
      return;
    }
    setIndex((current) => (current + delta + shots.length) % shots.length);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'ArrowLeft') {
      step(-1);
    } else if (event.key === 'ArrowRight') {
      step(1);
    }
  };

  const onClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    swipeStart.current = event.clientX;
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const delta = event.clientX - swipeStart.current;
    if (Math.abs(delta) > 40) {
      step(delta > 0 ? -1 : 1);
    }
  };

  return (
    <dialog
      className="case"
      id="case"
      aria-labelledby="case-title"
      ref={dialogRef}
      onKeyDown={onKeyDown}
      onClick={onClick}
    >
      <div className="case-body">
        <button className="case-close" type="button" data-action="close-case" onClick={onClose}>
          <CloseIcon />
          <span className="sr-only">{content.caseDialog.close}</span>
        </button>
        <div
          className={loaded ? 'case-media is-loaded' : 'case-media'}
          data-case="media"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
        >
          <img
            className={loaded ? 'case-shot is-loaded' : 'case-shot'}
            ref={shotRef}
            src={src || undefined}
            alt={alts[index] ?? ''}
            width={1400}
            height={875}
            decoding="async"
            onLoad={() => setLoadedSrc(src)}
          />
          <button
            className="case-nav case-prev"
            type="button"
            data-action="gallery-prev"
            aria-label={content.caseDialog.prev}
            hidden={shots.length < 2}
            onClick={() => step(-1)}
          >
            <PrevIcon />
          </button>
          <button
            className="case-nav case-next"
            type="button"
            data-action="gallery-next"
            aria-label={content.caseDialog.next}
            hidden={shots.length < 2}
            onClick={() => step(1)}
          >
            <NextIcon />
          </button>
          <div className="case-dots" data-case="dots">
            {shots.length > 1 &&
              shots.map((shot, dotIndex) => (
                <button
                  key={shot}
                  type="button"
                  aria-label={alts[dotIndex] ?? ''}
                  aria-current={dotIndex === index ? 'true' : 'false'}
                  onClick={() => setIndex(dotIndex)}
                />
              ))}
          </div>
        </div>
        <p className="case-kicker" data-case="kicker">
          {copy?.case.kicker ?? ''}
        </p>
        <h2 id="case-title" data-case="title">
          {copy?.title ?? ''}
        </h2>
        <p className="case-lead" data-case="lead">
          {copy?.case.lead ?? ''}
        </p>
        <ul className="case-points" data-case="points">
          {copy?.case.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
        <dl className="case-meta">
          <div>
            <dt>{content.caseDialog.role}</dt>
            <dd data-case="role">{copy?.case.role ?? ''}</dd>
          </div>
          <div hidden={!copy?.case.tests}>
            <dt>{content.caseDialog.tests}</dt>
            <dd data-case="tests">{copy?.case.tests ?? ''}</dd>
          </div>
        </dl>
        <div className="case-actions">
          <a
            className="btn btn-primary"
            data-case="demo"
            href={project?.demo ?? '#'}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{content.actions.demo}</span>
            <span className="sr-only">{content.actions.newTab}</span>
          </a>
          <a
            className="btn btn-ghost"
            data-case="code"
            href={project?.code ?? '#'}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{content.actions.code}</span>
            <span className="sr-only">{content.actions.newTab}</span>
          </a>
        </div>
      </div>
    </dialog>
  );
}
