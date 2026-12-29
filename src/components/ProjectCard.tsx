import { useRef, type CSSProperties, type MouseEvent } from 'react';
import type { Project, ProjectCopy } from '../data/types';
import type { SiteContent } from '../data/types';
import { Emblem } from './Emblems';
import { ExternalIcon } from './Icons';

interface ProjectCardProps {
  project: Project;
  copy: ProjectCopy;
  content: SiteContent;
  index: number;
  order: number;
  visible: boolean;
  featured: boolean;
  onOpenCase: (key: Project['key'], trigger: HTMLElement | null) => void;
}

export function ProjectCard({
  project,
  copy,
  content,
  index,
  order,
  visible,
  featured,
  onOpenCase,
}: ProjectCardProps) {
  const detailsRef = useRef<HTMLButtonElement>(null);

  const onClick = (event: MouseEvent<HTMLLIElement>) => {
    const target = event.target;
    if (target instanceof Element && target.closest('a, button')) {
      return;
    }
    if (window.getSelection()?.toString().length) {
      return;
    }
    onOpenCase(project.key, detailsRef.current);
  };

  return (
    <li
      className={featured ? 'card spot reveal is-featured' : 'card spot reveal'}
      style={{ '--delay': `${index * 60}ms`, '--order': String(order) } as CSSProperties}
      data-project={project.key}
      data-stacks={project.stacks.join(' ')}
      hidden={!visible}
      onClick={onClick}
    >
      <div className="shot">
        <img
          src={`/previews/${project.preview}-800.webp`}
          srcSet={`/previews/${project.preview}-400.webp 400w, /previews/${project.preview}-800.webp 800w`}
          sizes={
            featured
              ? '(max-width: 999px) calc(100vw - 72px), 620px'
              : '(max-width: 720px) calc(100vw - 72px), 360px'
          }
          width={800}
          height={500}
          alt={copy.shotAlt}
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className="card-body">
        <div className="card-top">
          <Emblem project={project.key} />
          <span className={project.chipCode ? 'chip chip-code' : 'chip'}>{copy.chip}</span>
        </div>
        <h3>{copy.title}</h3>
        <p>{copy.text}</p>
        <ul className="tags">
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <div className="actions">
          <a
            className="btn btn-primary btn-sm"
            href={project.demo}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{content.actions.demo}</span>
            <ExternalIcon strokeWidth={2} />
            <span className="sr-only">{content.actions.newTab}</span>
          </a>
          <a
            className="btn btn-link btn-sm"
            href={project.code}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{content.actions.code}</span>
            <span className="sr-only">{content.actions.newTab}</span>
          </a>
          <button
            className="btn-details"
            type="button"
            data-action="open-case"
            ref={detailsRef}
            onClick={() => onOpenCase(project.key, detailsRef.current)}
          >
            <span>{content.actions.details}</span>
          </button>
        </div>
      </div>
    </li>
  );
}
