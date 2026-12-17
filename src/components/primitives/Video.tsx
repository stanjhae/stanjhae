'use client';
import Image from 'next/image';
import { useState } from 'react';
import { mdiPlay } from '@mdi/js';
import { Icon } from './Icon';
import { youtubeId } from '@/data/campaign';

export function Video({
  title,
  url,
  experience,
}: {
  title: string;
  url: string;
  experience: string;
}) {
  const id = youtubeId({ url });
  const [open, setOpen] = useState(false);
  const poster = (
    <Image src="/art/cavalry.jpg" width={1280} height={720} alt="My CV has a beat" unoptimized />
  );
  if (!id)
    return (
      <a className="film" href={experience} aria-label="Read my engineering experience">
        {poster}
      </a>
    );
  if (!open)
    return (
      <a
        href={url}
        className="film"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setOpen(true);
        }}
        aria-label={'Play ' + title + ' · 3:06'}
      >
        {poster}
        <span>
          <Icon path={mdiPlay} /> Watch the full video · 3:06
        </span>
      </a>
    );
  return (
    <>
      <iframe
        className="film"
        title={title}
        ref={(frame) => {
          frame?.focus();
        }}
        src={
          'https://www.youtube-nocookie.com/embed/' +
          id +
          '?autoplay=1&playsinline=1&cc_load_policy=1'
        }
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
      <a className="action" href={url}>
        Watch on YouTube ↗
      </a>
      <a className="action" href={experience}>
        Read experience ↓
      </a>
    </>
  );
}
