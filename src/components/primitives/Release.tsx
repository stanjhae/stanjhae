import { Clip } from './Clip';
import { dateLabel, type Entry } from '@/data/catalogue';
export function Release({
  title,
  release,
}: {
  title: string;
  release: NonNullable<Entry['release']>;
}) {
  return (
    <section className="release">
      <h2>{[release.format, dateLabel({ date: release.date })].filter(Boolean).join(' · ')}</h2>
      {release.credits && <p>{release.credits}</p>}
      {release.audio && <Clip title={title} {...release.audio} preview={false} />}
      {release.lyrics && (
        <details>
          <summary>Lyrics</summary>
          <p className="whitespace-pre-line">{release.lyrics}</p>
        </details>
      )}
    </section>
  );
}
