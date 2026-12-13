import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Clip } from './primitives/Clip';

const titles = {
  'food-for-thought': 'Food for Thought',
  'coming-out': 'Coming Out',
  'what-i-meant': 'What I Meant',
};

export function Preview({ track }: { track: keyof typeof titles }) {
  const path = join(process.cwd(), 'public', 'audio', track);
  if (!existsSync(path + '.mp3')) return null;
  const url = '/audio/' + track;
  return (
    <Clip
      title={titles[track]}
      src={url + '.mp3'}
      captions={existsSync(path + '.vtt') ? url + '.vtt' : undefined}
    />
  );
}
