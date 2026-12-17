import Link from 'next/link';
import { mdiArrowRight, mdiArrowTopRight } from '@mdi/js';
import { catalogue, href, kinds, selectHomepage } from '@/data/catalogue';
import { identity } from '@/data/identity';
import { Box } from './primitives/Box';
import { Icon } from './primitives/Icon';
import { Recording } from './Recording';

export function SelectedWork() {
  const picks = selectHomepage({ entries: catalogue, hiring: identity.availableForWork });
  return (
    <Box as="section" id="selected" className="feed wrap pad" aria-labelledby="work-title">
      <Box className="section-heading">
        <Box as="h2" id="work-title">
          Selected <Box as="em">Work</Box>
        </Box>
        <Link className="action" href="/sound">
          Stanjhae Music <Icon path={mdiArrowRight} />
        </Link>
      </Box>
      {picks.map((entry) =>
        entry.id === identity.cvReleaseId ? (
          <Recording key={entry.id} placement="feed" />
        ) : (
          <Link key={entry.id} className="work-item" href={href(entry)}>
            <Box as="span" className="label">
              {entry.homepageCategory ?? kinds[entry.type]}
            </Box>
            <Box as="h3">{entry.title}</Box>
            <Box as="p">
              {entry.id === identity.currentProjectId && entry.stage === 'Active' && (
                <Box as="strong" className="accent">
                  Currently building ·{' '}
                </Box>
              )}
              {entry.description}
            </Box>
            <Icon path={mdiArrowTopRight} />
          </Link>
        ),
      )}
      <Box className="actions">
        <Link href="/timeline" className="action">
          View full timeline <Icon path={mdiArrowRight} />
        </Link>
      </Box>
    </Box>
  );
}
