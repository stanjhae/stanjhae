'use client';

import { useState } from 'react';

export function Clip({ title, src, captions }: { title: string; src: string; captions?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className="clip">
      <figcaption>{title}</figcaption>
      {failed ? (
        <output>This preview couldn’t load.</output>
      ) : (
        <audio
          aria-label={'Preview ' + title}
          preload="none"
          controls
          src={src}
          onError={() => setFailed(true)}
          onPlay={({ currentTarget }) => {
            for (const other of document.querySelectorAll<HTMLAudioElement>('.clip audio')) {
              if (other !== currentTarget) other.pause();
            }
          }}
          onTimeUpdate={({ currentTarget }) => {
            if (currentTarget.currentTime >= 30) {
              currentTarget.pause();
              currentTarget.currentTime = 0;
            }
          }}
        >
          <track kind="captions" src={captions} srcLang="en" default />
        </audio>
      )}
    </figure>
  );
}
