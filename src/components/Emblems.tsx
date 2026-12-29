import type { ProjectKey } from '../data/types';

export function Emblem({ project }: { project: ProjectKey }) {
  switch (project) {
    case 'racing':
      return (
        <svg className="emblem" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="e-racing" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#141118" />
              <stop offset="1" stopColor="#050507" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="15" fill="url(#e-racing)" />
          <polygon points="10,40 23,21 41,21 54,40" fill="#f5d547" />
          <circle cx="21" cy="42.5" r="6.5" fill="#2ee6ff" />
          <circle cx="43" cy="42.5" r="6.5" fill="#2ee6ff" />
        </svg>
      );
    case 'finance':
      return (
        <svg className="emblem" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="e-finance" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1d4ed8" />
              <stop offset="1" stopColor="#0ea5e9" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="15" fill="url(#e-finance)" />
          <rect x="16" y="36" width="7" height="14" rx="2.5" fill="#fff" />
          <rect x="28.5" y="28" width="7" height="22" rx="2.5" fill="#fff" />
          <rect x="41" y="19" width="7" height="31" rx="2.5" fill="#fff" />
        </svg>
      );
    case 'desk':
      return (
        <svg className="emblem" viewBox="0 0 64 64" aria-hidden="true">
          <rect width="64" height="64" rx="12" fill="#c8102e" />
          <g transform="translate(8.5 8.5) scale(1.96)" fill="#ffffff">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M5.79876 12.5254C6.62293 12.6672 7.25 13.3854 7.25 14.25V17.4243C7.25 18.5869 6.13717 19.4263 5.01924 19.1069L3.51924 18.6784C2.76796 18.4637 2.25 17.777 2.25 16.9957V14.8681C2.25 14.2052 2.6245 13.5992 3.21738 13.3028L4.27068 12.7762C4.28684 12.5475 4.31568 12.2452 4.36723 11.8918C4.48282 11.0991 4.71539 10.0294 5.18788 8.9494C5.66054 7.86904 6.38525 6.7517 7.49859 5.90343C8.6218 5.04765 10.0964 4.5 12 4.5C13.9036 4.5 15.3782 5.04765 16.5014 5.90343C17.6148 6.7517 18.3395 7.86904 18.8121 8.9494C19.2846 10.0294 19.5172 11.0991 19.6328 11.8918C19.6843 12.2452 19.7132 12.5475 19.7293 12.7762L20.7826 13.3028C21.3755 13.5992 21.75 14.2052 21.75 14.868V16.9957C21.75 17.777 21.232 18.4637 20.4808 18.6784L18.9808 19.1069C17.8628 19.4263 16.75 18.5869 16.75 17.4243V14.25C16.75 13.3854 17.3771 12.6672 18.2012 12.5254C18.1877 12.399 18.1705 12.2592 18.1485 12.1083C18.0453 11.4009 17.8404 10.4706 17.4379 9.55063C17.0355 8.63098 16.4477 7.74832 15.5923 7.09658C14.7468 6.45235 13.5964 6 12 6C10.4036 6 9.2532 6.45235 8.40766 7.09658C7.55225 7.74832 6.96446 8.63098 6.56212 9.55063C6.15961 10.4706 5.95468 11.4009 5.85152 12.1083C5.82952 12.2592 5.81227 12.399 5.79876 12.5254ZM18.823 14H18.5C18.3619 14 18.25 14.112 18.25 14.25V17.4243C18.25 17.5904 18.409 17.7103 18.5687 17.6647L20.0687 17.2361C20.176 17.2054 20.25 17.1073 20.25 16.9957V14.868C20.25 14.7733 20.1965 14.6868 20.1118 14.6444L18.823 14ZM5.17705 14L3.8882 14.6445C3.8035 14.6868 3.75 14.7734 3.75 14.8681V16.9957C3.75 17.1073 3.82399 17.2054 3.93132 17.2361L5.43132 17.6647C5.59102 17.7103 5.75 17.5904 5.75 17.4243V14.25C5.75 14.112 5.63807 14 5.5 14H5.17705Z"
            />
          </g>
        </svg>
      );
    case 'todo':
      return (
        <svg className="emblem" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="e-todo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0d9488" />
              <stop offset="1" stopColor="#22c55e" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="15" fill="url(#e-todo)" />
          <path
            d="M17 33 L28 44 L47 21"
            fill="none"
            stroke="#fff"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'withdraw':
      return (
        <svg className="emblem" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="e-withdraw" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#10b981" />
              <stop offset="1" stopColor="#047857" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="15" fill="url(#e-withdraw)" />
          <polygon points="32,13 44,28 37,28 37,44 27,44 27,28 20,28" fill="#fff" />
          <rect x="20" y="49" width="24" height="6" rx="3" fill="#fff" />
        </svg>
      );
    case 'catalog':
      return (
        <svg className="emblem" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="e-catalog" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#242edb" />
              <stop offset="1" stopColor="#6d5bff" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="15" fill="url(#e-catalog)" />
          <rect x="15" y="15" width="14" height="14" rx="4" fill="#fff" />
          <rect x="35" y="15" width="14" height="14" rx="4" fill="#fff" />
          <rect x="15" y="35" width="14" height="14" rx="4" fill="#fff" />
          <rect x="35" y="35" width="14" height="14" rx="4" fill="#fff" />
        </svg>
      );
    case 'tariffs':
      return (
        <svg className="emblem" viewBox="0 0 64 64" aria-hidden="true">
          <use href="#emblem" />
        </svg>
      );
    case 'buyer':
      return (
        <svg className="emblem" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <linearGradient id="e-buyer" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8b5cf6" />
              <stop offset="1" stopColor="#4c1d95" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="15" fill="url(#e-buyer)" />
          <path
            d="M32 13 L51 23 L51 41 L32 51 L13 41 L13 23 Z M13 23 L32 33 L51 23 M32 33 L32 51"
            fill="none"
            stroke="#fff"
            strokeWidth="4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
