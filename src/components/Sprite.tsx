export function Sprite() {
  return (
    <svg className="sprite" aria-hidden="true" focusable="false">
      <symbol id="emblem" viewBox="0 0 64 64">
        <defs>
          <linearGradient id="emblem-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5b6cff" />
            <stop offset="1" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="15" fill="url(#emblem-bg)" />
        <g fill="#ffffff">
          <rect x="18" y="30" width="28" height="4" rx="2" />
          <rect x="13" y="21.5" width="5.5" height="21" rx="2.5" />
          <rect x="45.5" y="21.5" width="5.5" height="21" rx="2.5" />
          <rect x="8" y="26" width="4.5" height="12" rx="2.1" />
          <rect x="51.5" y="26" width="4.5" height="12" rx="2.1" />
        </g>
      </symbol>
      <symbol id="icon-telegram" viewBox="0 0 24 24">
        <path
          d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.64 6.6-1.72 8.1c-.13.58-.47.72-.96.45l-2.64-1.95-1.28 1.23c-.14.14-.26.26-.53.26l.19-2.68 4.87-4.4c.21-.19-.05-.3-.33-.11L9.3 13.44l-2.6-.81c-.56-.18-.58-.56.12-.83l10.13-3.9c.47-.17.87.11.69.7Z"
          fill="currentColor"
        />
      </symbol>
      <symbol id="icon-linkedin" viewBox="0 0 24 24">
        <path
          d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.83v1.66h.05c.53-.95 1.84-1.96 3.78-1.96 4.04 0 4.79 2.5 4.79 5.76V21h-4v-5.33c0-1.27-.02-2.9-1.77-2.9-1.77 0-2.04 1.34-2.04 2.8V21h-4V9Z"
          fill="currentColor"
        />
      </symbol>
      <symbol id="icon-github" viewBox="0 0 24 24">
        <path
          d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"
          fill="currentColor"
        />
      </symbol>
    </svg>
  );
}
