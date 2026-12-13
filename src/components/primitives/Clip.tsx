'use client';

import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { mdiClose, mdiPause, mdiPlay } from '@mdi/js';
import { Icon } from './Icon';

type Track = {
  title: string;
  src: string;
  captions?: string;
  language?: string;
  preview?: boolean;
};
const Player = createContext<{
  current?: string;
  playing: boolean;
  toggle: (track: Track) => void;
} | null>(null);

// A single media element lives above the route boundary so internal links
// leave the currentTime and native controls intact.
export function ListeningRoom({ children }: { children: ReactNode }) {
  const [track, setTrack] = useState<Track>();
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const player = useRef<HTMLAudioElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  function toggle({ src, ...other }: Track) {
    const audio = player.current;
    if (!audio) return;
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (track?.src === src && !audio.paused) {
      audio.pause();
      return;
    }
    setFailed(false);
    if (track?.src !== src || audio.error) {
      setTrack({ src, ...other });
      audio.src = src;
    }
    void audio.play().catch((error) => {
      if (error.name !== 'AbortError') setFailed(true);
    });
  }
  function close() {
    player.current?.pause();
    player.current?.removeAttribute('src');
    player.current?.load();
    setTrack(undefined);
    setPlaying(false);
    setFailed(false);
    if (opener.current?.isConnected) opener.current.focus();
    else document.querySelector<HTMLElement>('.brand')?.focus();
  }
  return (
    <Player.Provider value={{ current: track?.src, playing, toggle }}>
      {children}
      <aside hidden={!track} className="listening-room" aria-label="Listening room">
        <div aria-live="polite">{failed ? 'This recording couldn’t load.' : track?.title}</div>
        <audio
          ref={player}
          controls
          preload="none"
          aria-label={track?.title}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            if (player.current?.getAttribute('src')) setFailed(true);
          }}
          onTimeUpdate={({ currentTarget }) => {
            if (track?.preview && currentTarget.currentTime >= 30) {
              currentTarget.pause();
              currentTarget.currentTime = 0;
            }
          }}
        >
          <track
            key={track?.src}
            kind="captions"
            src={track?.captions}
            srcLang={track?.language ?? 'en'}
            default
          />
        </audio>
        <button type="button" aria-label="Close player" onClick={close}>
          <Icon path={mdiClose} />
        </button>
      </aside>
    </Player.Provider>
  );
}

export function Clip({ title, src, captions, language, preview = true }: Track) {
  const player = useContext(Player);
  if (!player) return null;
  const active = player.current === src && player.playing;
  return (
    <button
      type="button"
      className="clip"
      aria-label={(active ? 'Pause ' : 'Play ') + title + (preview ? ' preview' : '')}
      onClick={() => player.toggle({ title, src, captions, language, preview })}
    >
      <Icon path={active ? mdiPause : mdiPlay} />
      {title}
      {preview && <span className="label">Preview</span>}
    </button>
  );
}
