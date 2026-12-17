import type { Block, Entry } from './catalogue';

// Add approved, locally published essays here. Never put private drafts in Git.
type Essay = Pick<
  Entry,
  'id' | 'slug' | 'title' | 'description' | 'tags' | 'series' | 'related' | 'links' | 'media'
> & {
  published: string;
  body: [Block, ...Block[]];
};
const originals: Essay[] = [];

export function nativeEssay({ essay }: { essay: Essay }): Entry {
  return {
    ...essay,
    section: 'words',
    type: 'essay',
    status: 'published',
    visibility: 'public',
    presentation: { dropCap: true },
  };
}
export const essays = originals.map((essay) => nativeEssay({ essay }));

export function readingTime({ body }: { body: Block[] }) {
  const text = body
    .map((block) =>
      typeof block === 'string'
        ? block
        : 'quote' in block
          ? block.quote
          : 'heading' in block
            ? block.heading
            : 'flow' in block
              ? block.flow.join(' ')
              : (block.caption ?? ''),
    )
    .join(' ');
  return Math.max(1, Math.ceil((text.match(/\S+/g)?.length ?? 0) / 220));
}
