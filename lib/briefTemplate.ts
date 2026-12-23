import type { Item } from './types';
import { clientQuestions } from './questions';

export function briefText(items: Item[], questionOverrides: Record<string, string> = {}): string {
  const confirmed = (category: Item['category']) => items.filter(i => i.category === category && i.status === 'confirmed').map(i => i.text).join('; ') || 'To be confirmed';
  const questions = clientQuestions(items, questionOverrides).map(question => `- ${question.text}`).join('\n') || '- None';
  return `# Project brief\n\n**Deliverables:** ${confirmed('deliverable')}\n\n**Features:** ${confirmed('feature')}\n\n**Deadline:** ${confirmed('date')}\n\n**Content and responsibilities:** ${confirmed('responsibility')}\n\n**Constraints:** ${confirmed('constraint')}\n\n**Definition of done:** ${confirmed('decision')}\n\n**Revision rounds:** ${items.filter(i => i.status === 'confirmed' && /revision/i.test(i.text)).map(i => i.text).join('; ') || 'To be confirmed'}\n\n## Client questions\n${questions}`;
}

export function plainBrief(items: Item[]): string { return briefText(items).replace(/^# /gm, '').replace(/^## /gm, '').replace(/\*\*(.*?)\*\*/g, '$1'); }
