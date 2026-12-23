import type { Item } from './types';
import { checklistKey } from './checklist';

const defaults: Record<string, string> = {
  pages: 'I am assuming the agreed pages are the only deliverables for this first version.',
  features: 'I am assuming only the currently agreed core features are included in this first version.',
  content: 'I am assuming you will provide all final text, photos, and menu content before build starts.',
  deadline: 'I am assuming there is no fixed launch date until we agree one in writing.',
  done: 'I am assuming the project is complete when the agreed pages and features work on current mobile and desktop browsers.',
  revisions: 'I am assuming one consolidated round of revisions is included after the first review.',
};

export function openEssentialItems(items: Item[]): Item[] {
  return items.filter(item => item.blocking && item.status !== 'confirmed');
}

export function assumptionsMessage(items: Item[], byDate = ''): string {
  const date = byDate || '[date]';
  const assumptions = openEssentialItems(items)
    .map(item => defaults[checklistKey(item) ?? ''] ?? `I am assuming "${item.text}" is not included until it is confirmed.`);
  return `I'm starting on these assumptions unless you tell me otherwise by ${date}\n\n${assumptions.map((assumption, index) => `${index + 1}. ${assumption}`).join('\n')}`;
}
