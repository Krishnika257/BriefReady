import type { Item } from './types';

export type ClientQuestion = { itemId: string; text: string; blocking: boolean };

function questionFor(item: Item): string {
  const known: Record<string, string> = {
    'Pages and deliverables': 'Which pages and deliverables are included in scope?',
    'Core features': 'Which core features must be included?',
    'Who provides the content?': 'Who will provide the content, copy, and assets?',
    Deadline: 'What is the agreed project deadline?',
    'Definition of done': 'What must be true for this project to be considered complete?',
    'Revision rounds': 'How many revision rounds are included?',
  };
  if (known[item.text]) return known[item.text];
  if (item.category === 'date') return `What is the agreed date for: ${item.text}?`;
  return `Please confirm: ${item.text}`;
}

/** The five highest-priority unresolved points, written as questions for the client. */
export function clientQuestions(items: Item[], overrides: Record<string, string> = {}): ClientQuestion[] {
  return items
    .filter(item => item.status !== 'confirmed')
    .sort((a, b) => Number(b.blocking) - Number(a.blocking))
    .slice(0, 5)
    .map(item => ({ itemId: item.id, text: overrides[item.id]?.trim() || questionFor(item), blocking: item.blocking }));
}
