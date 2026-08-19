import { describe, expect, it } from 'vitest';

import { systems } from '@/data';

import {
  buildScaleField,
  formatAudienceUnit,
  formatScaleReadout,
  getScaleMetric,
  isScaleMetric,
} from './scale-field';

describe('isScaleMetric', () => {
  it('accepts only mau, users, devices and tickets with a numeric', () => {
    expect(
      isScaleMetric({
        metric: { id: 'mau', label: 'MONTHLY ACTIVE USERS', value: '~400,000', numeric: 400000 },
      }),
    ).toBe(true);
    expect(isScaleMetric({ metric: { id: 'users', label: 'USERS', value: '12,000+', numeric: 12000 } })).toBe(
      true,
    );
    expect(
      isScaleMetric({
        metric: { id: 'devices', label: 'ACTIVE DEVICES', value: '500,000+', numeric: 500000 },
      }),
    ).toBe(true);
    expect(
      isScaleMetric({ metric: { id: 'tickets', label: 'TICKETS', value: '15,000+', numeric: 15000 } }),
    ).toBe(true);
  });

  it('rejects qualitative strings and non-audience numerics', () => {
    expect(
      isScaleMetric({
        metric: { id: 'usage', label: 'DAILY USAGE', value: 'Thousands of customers', numeric: null },
      }),
    ).toBe(false);
    expect(
      isScaleMetric({
        metric: { id: 'partnerships', label: 'THIRD-PARTY PARTNERSHIPS', value: '6 active', numeric: 6 },
      }),
    ).toBe(false);
    expect(
      isScaleMetric({ metric: { id: 'surfaces', label: 'SURFACES', value: 'Mobile · TV · Web', numeric: 3 } }),
    ).toBe(false);
    expect(
      isScaleMetric({ metric: { id: 'modes', label: 'MODES', value: 'Rides · parcels · errands', numeric: 3 } }),
    ).toBe(false);
    expect(isScaleMetric({ metric: { id: 'crash-rate', label: 'CRASH RATE', value: 'sub-2%', numeric: 2 } })).toBe(
      false,
    );
  });
});

describe('buildScaleField', () => {
  const field = buildScaleField({ systems });

  it('lists only the three CV audience figures, largest numeric first', () => {
    expect(field.headline.map((contact) => contact.id)).toEqual([
      'teachbuddy',
      'oxygean-platform',
      'hiitown-events',
    ]);
    expect(field.primaryId).toBe('teachbuddy');
    expect(field.scaled).toHaveLength(3);
  });

  it('does not invent a figure for builds that lack one', () => {
    expect(getScaleMetric({ system: systems.find((system) => system.id === 'cashew-bnpl')! })).toBeNull();
    expect(getScaleMetric({ system: systems.find((system) => system.id === 'indiafirst')! })).toBeNull();
    expect(getScaleMetric({ system: systems.find((system) => system.id === 'hiitown-logistics')! })).toBeNull();
  });

  it('keeps the CV string and names the unit in plain words', () => {
    const teachbuddy = field.headline[0];
    expect(teachbuddy).toBeDefined();
    expect(teachbuddy!.metric).not.toBeNull();
    expect(formatAudienceUnit({ metric: teachbuddy!.metric! })).toBe('Active devices');
    expect(formatScaleReadout({ contact: teachbuddy! })).toBe('500,000+ active devices');

    const hiitown = field.headline.find((contact) => contact.id === 'hiitown-events');
    expect(hiitown).toBeDefined();
    expect(hiitown!.name).toBe('Hiitown');
    expect(hiitown!.metric).not.toBeNull();
    expect(formatAudienceUnit({ metric: hiitown!.metric! })).toBe('Tickets');
    expect(formatScaleReadout({ contact: hiitown! })).toBe('15,000+ tickets');
  });
});
