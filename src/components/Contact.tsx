'use client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { identity } from '@/data/identity';
import { Box } from './primitives/Box';

export function Contact({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <>
      <Box className="wrap contact-line">
        <Box as="h2">
          Say <Box as="em">hi.</Box>
        </Box>
        <Box as="a" className="action" href={'mailto:' + identity.email}>
          {identity.email}
        </Box>
        {identity.availableForWork && path !== '/cv' && (
          <Link className="action" href="/cv">
            Hiring? View my CV.
          </Link>
        )}
      </Box>
      {path === '/' && children}
    </>
  );
}
