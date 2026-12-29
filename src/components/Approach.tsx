import type { CSSProperties } from 'react';
import type { SiteContent } from '../data/types';

export function Approach({ content }: { content: SiteContent }) {
  return (
    <section className="section" id="approach" aria-labelledby="approach-title">
      <div className="section-head reveal">
        <h2 id="approach-title">{content.approach.title}</h2>
        <p>{content.approach.lead}</p>
      </div>
      <ul className="facts">
        {content.approach.items.map((item, index) => (
          <li
            key={item.title}
            className="fact spot reveal"
            style={{ '--delay': `${index * 60}ms` } as CSSProperties}
          >
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
