import type { Item } from './types';
import { checklist, checklistKey } from './checklist';
import forks from './forks.json';

export type ClientQuestion = { itemId: string; text: string; blocking: boolean };

function questionFor(item: Item): string {
  const known: Record<string, string> = {
    'Pages and deliverables': 'Which pages and deliverables are included in scope?',
    'Core features': 'Which core features must be included?',
    'Who provides the content?': 'Who will provide the text, photos and menu?',
    Deadline: 'On what date must the website be live?',
    'Definition of done': 'What must work for you to call the project finished?',
    'Revision rounds': 'How many revision rounds are included?',
  };
  const evidence = `${item.text} ${item.quote?.text ?? ''}`;
  const vague = Object.keys(forks).find(word => new RegExp(`\\b${word.replace(/ /g, '\\s+')}\\b`, 'i').test(evidence));
  if (vague) return `Which of these is closest to what you mean by '${vague}'? ${forks[vague as keyof typeof forks].join(' / ')}`;
  if (/ordering/i.test(item.text)) return 'Is online ordering part of this version?';
  if (known[item.text]) return known[item.text];
  if (item.category === 'date') return `What is the agreed date for: ${item.text}?`;
  return `Please confirm: ${item.text}`;
}

/** The five highest-priority unresolved points, written as questions for the client. */
export function clientQuestions(items: Item[], overrides: Record<string, string> = {}): ClientQuestion[] {
  const order = new Map(checklist.map((entry, index) => [entry.key, index]));
  const seen = new Set<string>();
  return items
    .filter(item => item.status !== 'confirmed')
    .sort((a, b) => Number(b.blocking) - Number(a.blocking) || (order.get(checklistKey(a) || 'revisions') ?? 99) - (order.get(checklistKey(b) || 'revisions') ?? 99))
    .map(item => ({ itemId: item.id, text: overrides[item.id]?.trim() || questionFor(item), blocking: item.blocking }))
    .filter(question => {
      const key = question.text.toLowerCase().replace(/\s+/g, ' ').trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 5);
}

export function plainQuestions(items: Item[], overrides: Record<string, string> = {}): string {
  return clientQuestions(items, overrides).map((question, index) => `${index + 1}. ${question.text}`).join('\n');
}
