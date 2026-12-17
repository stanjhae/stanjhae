import { Contact } from '@/components/Contact';
import { Follow } from '@/components/Follow';
import { ListeningRoom } from '@/components/primitives/Clip';
import { hasAudio } from '@/components/Preview';
import { Fragment } from 'react';
import { PageCount } from '@/components/PageCount';
import './globals.css';
import localFont from 'next/font/local';
import Link from 'next/link';
import type { Metadata } from 'next';
import { mdiArrowUp } from '@mdi/js';
import { SITE_URL, googleSiteVerification } from '@/lib/site';
import { Header } from '@/components/Header';
import { ThemeSwitch } from '@/components/Controls';
import { Icon } from '@/components/primitives/Icon';
import { Mark } from '@/components/primitives/Mark';
import { Providers } from './providers';

const sans = localFont({
  src: './fonts/inter-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--sans',
});
const serif = localFont({
  src: [
    { path: './fonts/newsreader-latin-standard-normal.woff2', weight: '200 800', style: 'normal' },
    { path: './fonts/newsreader-latin-standard-italic.woff2', weight: '200 800', style: 'italic' },
  ],
  variable: '--serif',
  adjustFontFallback: 'Times New Roman',
});
export const metadata: Metadata = {
  metadataBase: SITE_URL,
  verification: { google: googleSiteVerification() },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  const AudioLayout = hasAudio ? ListeningRoom : Fragment;
  return (
    <html
      lang="en"
      className={sans.variable + ' ' + serif.variable}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <body>
        <Providers>
          <a className="skip" href="#main">
            Skip to content
          </a>
          <Header />
          {process.env.COUNT_SECTIONS === '1' && <PageCount />}
          <AudioLayout>
            <main id="main">{children}</main>
          </AudioLayout>
          <footer>
            <Contact>
              <Follow />
            </Contact>
            <div className="night">
              <div className="wrap">
                <div className="sign">
                  <Mark />
                  <p>
                    Perpetually <em>unfinished.</em>
                  </p>
                </div>
                <nav aria-label="Footer">
                  <Link href="/about#contact">Get in touch</Link>
                  <Link href="/timeline">Timeline</Link>
                  <Link href="/fragments">Fragments</Link>
                  <Link href="/figures">The Figures</Link>
                  <Link href="/unfinished">The Unfinished</Link>
                  <Link href="/cv">Professional history</Link>
                  <Link href="/#follow">Follow</Link>
                  <ThemeSwitch />
                  <a href="#top">
                    Back to top <Icon path={mdiArrowUp} />
                  </a>
                </nav>
              </div>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
