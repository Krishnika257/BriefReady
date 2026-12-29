import type { Item } from './types';

function normalized(text: string) {
  return text.toLowerCase().trim().replace(/^(?:a|an|the)\s+/, '').replace(/\s+/g, ' ');
}

/** Collapse repeated findings while keeping distinct categories and conflicting claims. */
export function uniqueItems(items: Item[]): Item[] {
  const pageNames = new Set(items.filter(i => i.category === 'deliverable' && /\s+page$/i.test(i.text))
    .map(i => normalized(i.text).replace(/\s+page$/, '')));
  const seen = new Set<string>();
  return items.filter(item => {
    const label = normalized(item.text);
    // A bare name is a second extraction of the same named page.
    if (item.category === 'deliverable' && pageNames.has(label)) return false;
    const key = JSON.stringify([item.category, label, item.status, Boolean(item.proposed)]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
