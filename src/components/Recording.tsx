import { cn } from '@/lib/cn';
import { youtubeId } from '@/data/campaign';
import Link from 'next/link';
import { identity } from '@/data/identity';
import { cavalry, href } from '@/data/catalogue';
import { Box } from './primitives/Box';
import { Video } from './primitives/Video';

export function Recording({ placement }: { placement: 'feed' | 'cv' | 'detail' }) {
  const cv = placement === 'cv';
  return (
    <Box
      className={cn('recording', {
        'feed-recording': placement === 'feed',
        'cv-recording': cv,
        'detail-recording': placement === 'detail',
      })}
    >
      <Box>
        <Video
          url={identity.cvReleaseUrl}
          title={cavalry.title}
          experience={cv ? '#experience' : '/cv#experience'}
        />
      </Box>
      <Box>
        {placement !== 'detail' && (
          <>
            <Box as="p" className="label">
              {cv ? 'Musical CV · December 2026' : 'Music / Engineering'}
            </Box>
            <Box as="h2">
              <Link href={href(cavalry)}>{cavalry.title} ↗</Link>
            </Box>
            {cv ? (
              identity.availableForWork &&
              youtubeId({ url: identity.cvReleaseUrl }) && (
                <Box as="p">Prefer to listen? My CV has a beat.</Box>
              )
            ) : (
              <Box as="p">{cavalry.description}</Box>
            )}
          </>
        )}
        <Box className="recording-links">
          {!cv && (
            <Link className="action" href="/cv">
              Read my CV →
            </Link>
          )}
          {identity.cvShortUrl && (
            <Box as="a" className="action" href={identity.cvShortUrl}>
              Watch the Short ↗
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
