import type { Item } from './types';
import { clientQuestions } from './questions';
import { uniqueItems } from './deduplicate';

function agreed(items: Item[], predicate: (item: Item) => boolean): string {
  const values = uniqueItems(items)
    .filter(item => item.status === 'confirmed' && !item.proposed && predicate(item))
    .map(item => item.text);
  return values.join('; ') || 'To be confirmed';
}

export function briefText(items: Item[], questionOverrides: Record<string, string> = {}): string {
  const questions = clientQuestions(items, questionOverrides)
    .map((question, index) => `${index + 1}. ${question.text}`)
    .join('\n') || 'To be confirmed';
  const deliverables = agreed(items, item => item.category === 'deliverable');
  const features = agreed(items, item => item.category === 'feature');
  const deadline = agreed(items, item => item.category === 'date');
  const content = agreed(items, item => item.category === 'responsibility');
  const definitionOfDone = agreed(items, item => item.category === 'decision' && !/revision/i.test(item.text));
  const revisions = agreed(items, item => item.category === 'decision' && /revision/i.test(item.text));
  const constraints = agreed(items, item => item.category === 'constraint');

  return `# Project brief

**Deliverables:** ${deliverables}

**Features:** ${features}

**Deadline:** ${deadline}

**Content and responsibilities:** ${content}

**Definition of done:** ${definitionOfDone}

**Revision rounds:** ${revisions}

**Constraints:** ${constraints}

## Open questions
${questions}`;
}

export function plainBrief(items: Item[], questionOverrides: Record<string, string> = {}): string {
  return briefText(items, questionOverrides)
    .replace(/^# /gm, '')
    .replace(/^## /gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1');
}
