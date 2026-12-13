'use client';
import { useTheme } from 'next-themes';
import { useState } from 'react';
import { mdiContentCopy, mdiPrinterOutline, mdiThemeLightDark } from '@mdi/js';
import { Box } from './primitives/Box';
import { Icon } from './primitives/Icon';

export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  return (
    <Box as="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      <Icon path={mdiThemeLightDark} /> Switch theme
    </Box>
  );
}
export function Print() {
  return (
    <Box as="button" className="action" onClick={() => window.print()}>
      <Icon path={mdiPrinterOutline} /> Print or save PDF
    </Box>
  );
}
export function Copy({ path, label = 'Copy link' }: { path: string; label?: string }) {
  const [state, setState] = useState('');
  async function copy() {
    const url = new URL(path, location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setState('Copied');
      setTimeout(() => setState(''), 2500);
    } catch {
      window.prompt('Copy this link', url);
    }
  }
  return (
    <Box as="button" className="action" onClick={copy} aria-live="polite">
      <Icon path={mdiContentCopy} />
      {state || label}
    </Box>
  );
}
