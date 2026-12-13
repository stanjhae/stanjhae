'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { pages } from '@/data/navigation';

// Optional coarse traffic counts. Only the top-level section leaves this component.
export function PageCount() {
  const path = usePathname();
  useEffect(() => {
    if (
      navigator.doNotTrack === '1' ||
      ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl)
    )
      return;
    const section = pages.find((p) => path === p.href || path.startsWith(p.href + '/'));
    if (!section) return;
    void fetch('/views', {
      method: 'POST',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      headers: { 'X-Section': section.href },
      keepalive: true,
    }).catch(() => {});
  }, [path]);
  return null;
}
