import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { mdiArrowTopRight, mdiArrowLeft } from '@mdi/js';
import {
  available,
  connections,
  href,
  dateLabel,
  kinds,
  when,
  type Entry,
  type Block,
} from '@/data/catalogue';
import { hiitownResults } from '@/data/results';
import { readingTime } from '@/data/essays';
import { Video } from '@/components/primitives/Video';
import { CavalryNotes } from '@/components/CavalryNotes';
import { Recording } from '@/components/Recording';
import { identity } from '@/data/identity';
import { pages } from '@/data/navigation';
import { Box } from '@/components/primitives/Box';
import { Icon } from '@/components/primitives/Icon';
import { Release } from '@/components/primitives/Release';
import { Poster } from '@/components/primitives/Poster';
import { Copy } from '@/components/Controls';
import { Entries, SeriesEssays } from '@/components/Editorial';
import { meta } from '@/lib/metadata';
import { cn } from '@/lib/cn';

type Props = PageProps<'/[section]/[slug]'>;
export const dynamicParams = false;
export function generateStaticParams() {
  return available.map(({ section, slug }) => ({ section, slug }));
}
async function lookup({ params }: Pick<Props, 'params'>) {
  const { section, slug } = await params;
  return available.find((entry) => entry.section === section && entry.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const entry = await lookup({ params });
  return meta({
    title: entry.seo?.title ?? entry.title,
    description: entry.seo?.description ?? entry.description,
    image: entry.seo?.image ?? entry.media?.src,
    path: href(entry),
    hidden: entry.visibility !== 'public',
    article: entry.type === 'essay',
  });
}
function Paragraph({ block }: { block: Block }) {
  if (typeof block === 'string') return <Box as="p">{block}</Box>;
  if ('flow' in block)
    return (
      <Box as="ol" className="project-flow">
        {block.flow.map((step) => (
          <Box as="li" key={step}>
            {step}
          </Box>
        ))}
      </Box>
    );
  if ('quote' in block) return <Box as="blockquote">“{block.quote}”</Box>;
  if ('heading' in block) return <Box as="h2">{block.heading}</Box>;
  return (
    <Box as="figure">
      <Image src={block.image} width={1200} height={800} alt={block.alt} />
      {block.caption && <Box as="figcaption">{block.caption}</Box>}
    </Box>
  );
}
function Intro({ entry }: { entry: Entry }) {
  const label = [kinds[entry.type], entry.role, entry.stage, dateLabel({ date: when(entry) })]
    .filter(Boolean)
    .join('  /  ');
  return (
    <Box>
      <Box as="p" className="label">
        {label}
      </Box>
      <Box as="h1" className="title">
        {entry.title}
      </Box>
      <Box as="p" className="standfirst">
        {entry.description}
      </Box>
      {entry.type === 'essay' && !entry.original && entry.body?.length ? (
        <Box as="p" className="byline">
          By {identity.name} · {readingTime({ body: entry.body })} min read
        </Box>
      ) : null}
      {entry.type === 'series' && <SeriesEssays series={entry.id} />}
      {!(entry.type === 'essay' && entry.body?.length) &&
        entry.links?.map((link) => (
          <Box as="a" className="action" key={link.url} href={link.url}>
            {link.label} <Icon path={mdiArrowTopRight} />
          </Box>
        ))}
    </Box>
  );
}
export default async function Detail({ params }: Props) {
  const entry = await lookup({ params });
  const parent = pages.find((nav) => nav.href === '/' + entry.section)!;
  const illustrated = !!entry.presentation?.poster || !!entry.media;
  return (
    <Box className="wrap inner detail">
      <Link className="back" href={parent.href}>
        <Icon path={mdiArrowLeft} /> {parent.title}
      </Link>
      <Box as="article">
        <Box as="header" className={cn({ spotlight: illustrated, 'text-head': !illustrated })}>
          <Intro entry={entry} />
          {illustrated && (
            <Box as="figure">
              {entry.id === 'oops' ? (
                <Video
                  title="Meet the Oopsies: 8 Bots, Zero Manners"
                  url="https://youtu.be/JIzi7ClnzsI"
                  duration="1:41"
                  experience="#story"
                >
                  <Poster entry={entry} />
                </Video>
              ) : (
                <Poster entry={entry} />
              )}
              {!entry.media && (
                <Box as="figcaption" className="label mt-3">
                  {entry.id === 'oops'
                    ? 'Meet the Oopsies · 8 Bots, Zero Manners'
                    : 'Concept artwork'}
                </Box>
              )}
            </Box>
          )}
        </Box>
        {entry.id === 'hiitown' && (
          <Box as="dl" className="results project-results" aria-label="Hiitown results">
            {hiitownResults.map(({ label, value }) => (
              <Box key={label}>
                <Box as="dt">{label}</Box>
                <Box as="dd">{value}</Box>
              </Box>
            ))}
          </Box>
        )}
        {entry.id === identity.cvReleaseId && (
          <>
            <Recording placement="detail" />
            <CavalryNotes />
          </>
        )}
        {entry.release && <Release title={entry.title} release={entry.release} />}
        <Box id="story" className={cn('reading', { drop: entry.presentation?.dropCap })}>
          {entry.original && (
            <Box as="p" className="reading-label label">
              Archive note · {entry.tags[0]}
            </Box>
          )}
          {entry.body?.map((block, i) => (
            <Paragraph key={i} block={block} />
          ))}
          {entry.type === 'essay' && entry.body?.length
            ? entry.links?.map((link) => (
                <Box as="a" className="action" href={link.url} key={link.url}>
                  {link.label} <Icon path={mdiArrowTopRight} />
                </Box>
              ))
            : null}
          {entry.original && (
            <Box as="a" className="action" href={entry.original}>
              Read the original on Medium <Icon path={mdiArrowTopRight} />
            </Box>
          )}
        </Box>
        <Box className="entry-tools">
          <Box as="p" className="label">
            {entry.tags.join('  /  ')}
          </Box>
          <Copy path={href(entry)} />
        </Box>
      </Box>
      <Entries
        title="Keep exploring"
        entries={connections({ entry }).filter((item) => item.series !== entry.id)}
      />
      <Box className="actions">
        <Box as="a" href="/rabbit-hole" className="action">
          Down the Rabbit Hole <Icon path={mdiArrowTopRight} />
        </Box>
      </Box>
    </Box>
  );
}
