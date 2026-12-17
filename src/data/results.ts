import { getSystem } from './systems';
export const results = [
  { system: 'teachbuddy', metric: 'devices', label: 'Active Android TV devices on TeachBuddy' },
  { system: 'hiitown-events', metric: 'tickets', label: 'Tickets delivered through Hiitown' },
  { system: 'hiitown-events', metric: 'events', label: 'Events supported by Hiitown' },
].map(({ system, metric, label }) => {
  const value = getSystem({ id: system })?.metrics.find((item) => item.id === metric)?.value;
  if (!value) throw new Error('Missing CV metric ' + metric);
  return { system, value, label };
});

export const hiitownResults = results.filter((item) => item.system === 'hiitown-events');
