'use client';

import { useState } from 'react';
import Link from 'next/link';
import { mdiArrowTopRight } from '@mdi/js';
import { Icon } from './Icon';
import type { interests } from '@/data/interests';

export function InterestMap({ subjects }: { subjects: typeof interests }) {
  const [selected, select] = useState(0);
  const subject = subjects[selected];
  return (
    <div className="mind">
      <fieldset className="constellation" aria-label="Explore an interest">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth=".23" />
          <g
            transform={'rotate(' + selected * 60 + ' 50 50)'}
            stroke="currentColor"
            strokeWidth=".2"
            fill="none"
          >
            <path d="M17 31 L50 12 83 31" />
            <ellipse cx="50" cy="50" rx="12" ry="38" transform="rotate(30 50 50)" />
            <ellipse cx="50" cy="50" rx="12" ry="38" transform="rotate(-30 50 50)" />
          </g>
          <circle cx="50" cy="50" r="5" fill="currentColor" className="accent" />
        </svg>
        {subjects.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === selected}
            aria-controls="connections"
            onClick={() => select(index)}
          >
            {name}
          </button>
        ))}
      </fieldset>
      <section id="connections" aria-live="polite" aria-atomic="true">
        <h2 className="title">{subject.name}</h2>
        {subject.items.map(({ title, path }) => (
          <Link href={path} key={path}>
            {title}
            <Icon path={mdiArrowTopRight} />
          </Link>
        ))}
      </section>
    </div>
  );
}
