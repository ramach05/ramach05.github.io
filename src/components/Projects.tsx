import { useEffect, useRef, useSyncExternalStore } from 'react';
import { filterKeys, projects, stackGroups, stackLabels } from '../data/projects';
import {
  readFilter,
  readServerFilter,
  setFilter,
  subscribeFilter,
} from '../data/filter';
import type { FilterKey, Project, ProjectKey, SiteContent } from '../data/types';
import { InfoIcon } from './Icons';
import { ProjectCard } from './ProjectCard';

function matches(project: Project, filter: FilterKey): boolean {
  if (filter === 'all') {
    return true;
  }
  const wanted = stackGroups[filter] ?? [filter];
  return project.stacks.some((stack) => wanted.includes(stack));
}

interface ProjectsProps {
  content: SiteContent;
  onOpenCase: (key: ProjectKey, trigger: HTMLElement | null) => void;
}

export function Projects({ content, onOpenCase }: ProjectsProps) {
  const filter = useSyncExternalStore(subscribeFilter, readFilter, readServerFilter);
  const gridRef = useRef<HTMLUListElement>(null);
  const firstRender = useRef(true);

  // Replay the card wave on filter change, but not on the first render.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const grid = gridRef.current;
    if (!grid) {
      return;
    }
    grid.classList.remove('is-animating');
    grid.getBoundingClientRect();
    grid.classList.add('is-animating');
    const timer = window.setTimeout(() => grid.classList.remove('is-animating'), 800);
    return () => window.clearTimeout(timer);
  }, [filter]);

  const order = new Map<ProjectKey, number>();
  projects.forEach((project) => {
    if (matches(project, filter)) {
      order.set(project.key, order.size);
    }
  });

  const shown = projects.filter((project) => matches(project, filter)).length;
  const countText = content.filters.count
    .replace('{shown}', String(shown))
    .replace('{total}', String(projects.length));

  return (
    <section className="section" id="projects" aria-labelledby="projects-title">
      <div className="section-head reveal">
        <h2 id="projects-title">{content.projectsSection.title}</h2>
        <p>{content.projectsSection.lead}</p>
      </div>

      <div className="filters reveal" role="group" aria-label={content.filters.label}>
        {filterKeys.map((key) => (
          <button
            key={key}
            className="filter"
            type="button"
            data-filter={key}
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            <span>{key === 'all' ? content.filters.all : stackLabels[key]}</span>
          </button>
        ))}
      </div>
      <p className="filter-count" role="status" data-filter-count>
        {countText}
      </p>

      <ul className="grid" ref={gridRef}>
        {projects.map((project, index) => (
          <ProjectCard
            key={project.key}
            project={project}
            copy={content.projects[project.key]}
            content={content}
            index={index}
            order={order.get(project.key) ?? 0}
            visible={matches(project, filter)}
            featured={index === 0}
            onOpenCase={onOpenCase}
          />
        ))}
      </ul>

      <aside className="note reveal">
        <InfoIcon />
        <p>{content.note}</p>
      </aside>
    </section>
  );
}
