'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { mdiClose, mdiMenu, mdiArrowBottomRight } from '@mdi/js';
import { identity } from '@/data/identity';
import { navigation } from '@/data/navigation';
import { Box } from './primitives/Box';
import { Icon } from './primitives/Icon';
import { Mark, Spiral } from './primitives/Mark';

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLElement>(null);
  return (
    <Box
      as="header"
      className="mast wrap"
      id="top"
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <Link href="/" aria-label="stanjhae index" className="brand" onClick={() => setOpen(false)}>
        <Mark />
      </Link>
      <Box className="profile-links">
        {identity.availableForWork && (
          <Link href="/cv" onClick={() => setOpen(false)}>
            <Box as="span" aria-hidden="true" className="status-dot" />
            Available for work
          </Link>
        )}
        <Link
          href="/cv"
          aria-current={path === '/cv' ? 'page' : undefined}
          onClick={() => setOpen(false)}
        >
          CV
        </Link>
      </Box>
      <Box
        as="a"
        href="/rabbit-hole"
        aria-label="The Rabbit Hole"
        title="Open a random piece"
        className="rabbit"
      >
        <Spiral />
        The Rabbit Hole
        <Icon path={mdiArrowBottomRight} />
      </Box>
      <Box
        as="button"
        className="menu"
        ref={trigger}
        aria-expanded={open}
        aria-controls="navigation"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Close' : 'Menu'}
        <Icon path={open ? mdiClose : mdiMenu} />
      </Box>
      <Box as="nav" aria-label="Main" id="navigation" data-open={open}>
        {navigation.map(({ href, title }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={
              path === href ? 'page' : path.startsWith(href + '/') ? 'location' : undefined
            }
          >
            {title}
          </Link>
        ))}
      </Box>
    </Box>
  );
}
