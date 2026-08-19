import { describe, expect, it } from 'vitest';

import {
  isStandbyOverlayMounted,
  isStandbyWindowActivity,
  nextStandbyGesture,
  consumeStandbyEvent,
} from './standby-wake';

describe('standby wake contract', () => {
  it('does not treat pointerdown or touchstart as window activity', () => {
    expect(isStandbyWindowActivity({ type: 'pointerdown' })).toBe(false);
    expect(isStandbyWindowActivity({ type: 'touchstart' })).toBe(false);
    expect(isStandbyWindowActivity({ type: 'click' })).toBe(false);
    expect(isStandbyWindowActivity({ type: 'pointermove' })).toBe(true);
    expect(isStandbyWindowActivity({ type: 'keydown' })).toBe(true);
  });

  it('keeps the overlay mounted after the first pointer even once standby is cleared', () => {
    const afterPointer = nextStandbyGesture({ phase: 'pointerdown' });
    expect(afterPointer).toBe('absorbing');
    expect(isStandbyOverlayMounted({ standby: false, gesture: afterPointer })).toBe(true);
  });

  it('unmounts only after the click (or guard timeout) is consumed', () => {
    expect(
      isStandbyOverlayMounted({
        standby: false,
        gesture: nextStandbyGesture({ phase: 'click' }),
      }),
    ).toBe(false);
    expect(
      isStandbyOverlayMounted({
        standby: false,
        gesture: nextStandbyGesture({ phase: 'timeout' }),
      }),
    ).toBe(false);
  });

  it('consumes the waking pointer so it cannot activate a control underneath', () => {
    const event = {
      prevented: false,
      stopped: false,
      preventDefault() {
        this.prevented = true;
      },
      stopPropagation() {
        this.stopped = true;
      },
    };

    consumeStandbyEvent({ event });
    expect(event.prevented).toBe(true);
    expect(event.stopped).toBe(true);
  });
});
