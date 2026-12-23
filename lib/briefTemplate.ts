import type { Item } from './types';

export function briefText(items: Item[]): string {
  const confirmed = (category: Item['category']) => items.filter(i => i.category === category && i.status === 'confirmed').map(i => i.text).join('; ') || 'To be confirmed';
  const questions = items.filter(i => i.status !== 'confirmed').slice(0, 5).map(i => `- ${i.text}`).join('\n') || '- None';
  return `# Project brief\n\n**Deliverables:** ${confirmed('deliverable')}\n\n**Features:** ${confirmed('feature')}\n\n**Deadline:** ${confirmed('date')}\n\n**Content and responsibilities:** ${confirmed('responsibility')}\n\n**Constraints:** ${confirmed('constraint')}\n\n## Open questions\n${questions}`;
}

export function plainBrief(items: Item[]): string { return briefText(items).replace(/^# /gm, '').replace(/^## /gm, '').replace(/\*\*(.*?)\*\*/g, '$1'); }
