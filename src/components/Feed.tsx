'use client';
import Link from 'next/link';
import type { Route } from 'next';
import { useState } from 'react';
import { mdiArrowTopRight } from '@mdi/js';
import { Box } from './primitives/Box';
import { Icon } from './primitives/Icon';
import { identity } from '@/data/identity';
type Row = { id: string; url: Route; title: string; date: string; label: string };
export function Feed({ rows, recording }: { rows: Row[]; recording: React.ReactNode }) {
  const [expanded, expand] = useState(false);
  const [filter, set] = useState('All');
  const categories = ['All', ...new Set(rows.map((row) => row.label))];
  const visible = rows.filter((row) => filter === 'All' || filter === row.label);
  return (
    <Box as="section" className="feed wrap pad">
      <Box className="section-heading">
        <Box as="h2">
          Lately
          <Box as="span" className="accent">
            .
          </Box>
        </Box>
        <Box as="fieldset" aria-label="Filter activity" className="filters">
          {categories.map((label) => (
            <Box
              key={label}
              as="button"
              onClick={() => {
                set(label);
                expand(false);
              }}
              aria-pressed={label === filter}
            >
              {label}
            </Box>
          ))}
        </Box>
      </Box>
      <Box aria-live="polite" className="sr-only">
        {visible.length} entries
      </Box>
      {visible.slice(0, expanded ? undefined : 6).map((row) =>
        row.id === identity.cvReleaseId ? (
          <Box key={row.id}>{recording}</Box>
        ) : (
          <Link href={row.url} key={row.url} className="feed-line">
            <Box as="span" className="label">
              {row.date}
            </Box>
            <Box as="span">{row.title}</Box>
            <Box as="span" className="label">
              {row.label}
            </Box>
            <Icon path={mdiArrowTopRight} />
          </Link>
        ),
      )}
      <Box className="actions">
        {visible.length > 6 && (
          <Box
            as="button"
            aria-expanded={expanded}
            className="action"
            onClick={() => expand(!expanded)}
          >
            {expanded ? 'Show fewer' : 'Show all ' + visible.length + ' entries'}
          </Box>
        )}
        <Link href="/timeline" className="action">
          The Timeline →
        </Link>
      </Box>
    </Box>
  );
}
