import { describe, expect, it } from 'vitest';

import { splitProse } from './prose';

describe('splitProse', () => {
  it('returns a single paragraph when there is no blank line', () => {
    expect(splitProse({ text: 'One sentence. Another still in the same block.' })).toEqual([
      'One sentence. Another still in the same block.',
    ]);
  });

  it('breaks on blank lines and drops empty slices', () => {
    expect(splitProse({ text: 'First.\n\nSecond.\n\n\nThird. ' })).toEqual([
      'First.',
      'Second.',
      'Third.',
    ]);
  });
});
