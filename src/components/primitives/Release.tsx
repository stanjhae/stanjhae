import { dateLabel, type Entry } from '@/data/catalogue';
export function Release({ release }: { release: NonNullable<Entry['release']> }) {
  return (
    <section className="release">
      <h2>{[release.format, dateLabel({ date: release.date })].filter(Boolean).join(' · ')}</h2>
      {release.credits && <p>{release.credits}</p>}
      {release.audio && (
        <audio controls preload="none" src={release.audio.src} aria-label="Listen to release">
          <track
            default
            kind="captions"
            src={release.audio.captions}
            srcLang={release.audio.language}
          />
        </audio>
      )}
      {release.lyrics && (
        <details>
          <summary>Lyrics</summary>
          <p className="whitespace-pre-line">{release.lyrics}</p>
        </details>
      )}
    </section>
  );
}
