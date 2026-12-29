import type { FilterKey, Project } from './types';

export type { FilterKey, Project, ProjectKey, StackKey } from './types';

/** Card order: the array drives both the markup and the counters. */
export const projects: readonly Project[] = [
  {
    key: 'racing',
    stacks: ['react', '3d'],
    demo: 'https://ramach05.github.io/3D-WEB-Racing-Platform/',
    code: 'https://github.com/ramach05/3D-WEB-Racing-Platform',
    tags: ['React 19', 'React Three Fiber', 'Rapier', 'TypeScript'],
    preview: 'racing',
    shots: [
      '/previews/racing-800.webp',
      '/previews/gallery/racing-1.webp',
      '/previews/gallery/racing-2.webp',
      '/previews/gallery/racing-3.webp',
      '/previews/gallery/racing-4.webp',
    ],
    chipCode: true,
    statTests: 577,
  },
  {
    key: 'finance',
    stacks: ['angular'],
    demo: 'https://ramach05.github.io/finance-dashboard/',
    code: 'https://github.com/ramach05/finance-dashboard',
    tags: ['Angular 22', 'Native Federation', 'D3', 'TypeScript', 'Live data'],
    preview: 'finance',
    shots: [
      '/previews/finance-800.webp',
      '/previews/gallery/finance-1.webp',
      '/previews/gallery/finance-2.webp',
      '/previews/gallery/finance-3.webp',
      '/previews/gallery/finance-4.webp',
    ],
    chipCode: true,
    statTests: 108,
  },
  {
    key: 'desk',
    stacks: ['vue'],
    demo: 'https://ramach05.github.io/service-desk/',
    code: 'https://github.com/ramach05/service-desk',
    tags: ['Nuxt 4', 'Vue 3', 'Pinia', 'TypeScript'],
    preview: 'desk',
    shots: [
      '/previews/desk-800.webp',
      '/previews/gallery/desk-1.webp',
      '/previews/gallery/desk-2.webp',
      '/previews/gallery/desk-3.webp',
    ],
    chipCode: true,
    statTests: 87,
  },
  {
    key: 'buyer',
    stacks: ['vue'],
    demo: 'https://ramach05.github.io/buyer-cabinet/',
    code: 'https://github.com/ramach05/buyer-cabinet',
    tags: ['Vue 3', 'TypeScript', 'Tailwind', 'Vite'],
    preview: 'buyer',
    shots: [
      '/previews/buyer-800.webp',
      '/previews/gallery/buyer-1.webp',
      '/previews/gallery/buyer-2.webp',
      '/previews/gallery/buyer-3.webp',
    ],
    chipCode: true,
    statTests: 63,
  },
  {
    key: 'todo',
    stacks: ['react'],
    demo: 'https://ramach05.github.io/Beautiful-todoApp/',
    code: 'https://github.com/ramach05/Beautiful-todoApp',
    tags: ['React 19', 'oRPC', 'TanStack', 'Effector'],
    preview: 'todo',
    shots: [
      '/previews/todo-800.webp',
      '/previews/gallery/todo-1.webp',
      '/previews/gallery/todo-2.webp',
      '/previews/gallery/todo-3.webp',
    ],
    chipCode: false,
    statTests: 70,
  },
  {
    key: 'withdraw',
    stacks: ['next'],
    demo: 'https://ramach05.github.io/withdraw-page/withdraw/',
    code: 'https://github.com/ramach05/withdraw-page',
    tags: ['Next.js', 'React 19', 'Zustand', 'TypeScript'],
    preview: 'withdraw',
    shots: [
      '/previews/withdraw-800.webp',
      '/previews/gallery/withdraw-1.webp',
      '/previews/gallery/withdraw-2.webp',
    ],
    chipCode: false,
    statTests: 14,
  },
  {
    key: 'catalog',
    stacks: ['react'],
    demo: 'https://ramach05.github.io/product-catalog/',
    code: 'https://github.com/ramach05/product-catalog',
    tags: ['React 18', 'Zustand', 'Vite', 'TypeScript'],
    preview: 'catalog',
    shots: [
      '/previews/catalog-800.webp',
      '/previews/gallery/catalog-1.webp',
      '/previews/gallery/catalog-2.webp',
    ],
    chipCode: true,
    statTests: 0,
  },
  {
    key: 'tariffs',
    stacks: ['next'],
    demo: 'https://ramach05.github.io/fitness-tariffs/',
    code: 'https://github.com/ramach05/fitness-tariffs',
    tags: ['Next.js 15', 'React 19', 'Tailwind', 'TypeScript'],
    preview: 'tariffs',
    shots: ['/previews/tariffs-800.webp', '/previews/gallery/tariffs-1.webp'],
    chipCode: false,
    statTests: 0,
  },
];

export const filterKeys: readonly FilterKey[] = ['all', 'react', 'angular', 'vue', 'next', '3d'];

/** Stack names stay untranslated: they are framework names. */
export const stackLabels: Record<Exclude<FilterKey, 'all'>, string> = {
  react: 'React',
  angular: 'Angular',
  vue: 'Vue',
  next: 'Next.js',
  '3d': '3D',
};

/** Next.js is React, Nuxt is Vue, so the filter matches the superset. */
export const stackGroups: Partial<Record<FilterKey, readonly string[]>> = {
  react: ['react', 'next'],
  vue: ['vue', 'nuxt'],
};

export const projectCount = projects.length;

export const testsTotal = projects.reduce((sum, project) => sum + project.statTests, 0);

export const stacksTotal = 4;

export const careerStart = Date.UTC(2021, 0, 1);

function yearsInDevelopment(now: number): number {
  const date = new Date(now);
  const start = new Date(careerStart);
  const months =
    (date.getUTCFullYear() - start.getUTCFullYear()) * 12 + date.getUTCMonth() - start.getUTCMonth();
  return Math.max(1, Math.floor(months / 12));
}

/** Years count from the start date, so build and load each compute their own. */
export const experienceYears = yearsInDevelopment(Date.now());
