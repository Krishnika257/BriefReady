import type { Item } from './types';
import type { ClientQuestion } from './questions';

/** Split a client's reply into sentence-sized evidence and conservatively map each sentence to an open item. */
export function splitReply(reply: string, items: Item[]): Array<{ itemId: string; text: string }> {
  const open = items.filter(i => i.status !== 'confirmed');
  const sentences = reply.match(/[^.!?]+(?:[.!?]+|$)/g)?.map(s => s.trim()).filter(Boolean) ?? [];
  const used = new Set<string>();
  const out: Array<{ itemId: string; text: string }> = [];
  const rules: Array<[RegExp, RegExp]> = [
    [/deadline|date|by when|finish|due/i, /\b(by|deadline|finish|launch|complete|deliver|june|july|august|september|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2}(?:st|nd|rd|th)?\b)/i],
    [/content|provide|text|photo|image/i, /\b(provide|send|supply|content|text|photo|image|copy|menu)\b/i],
    [/definition|done|complete|approval/i, /\b(done|complete|approve|approval|works|working|accepted|finished)\b/i],
    [/revision/i, /\b(revision|round|changes|edits?)\b/i],
    [/feature|ordering|payment|form/i, /\b(out of scope|ordering|payment|form|feature|include|exclude)\b/i],
    [/page|deliverable/i, /\b(page|screen|site|website|deliverable)\b/i],
  ];
  for (const sentence of sentences) {
    const target = open.find(i => !used.has(i.id) && rules.some(([targetRe, sentenceRe]) => targetRe.test(i.text) && sentenceRe.test(sentence)));
    if (target) { used.add(target.id); out.push({ itemId: target.id, text: sentence }); }
  }
  return out;
}

/** Prefer explicit question numbers (1., 1), Q1:, or 1 -); use keyword matching otherwise. */
export function matchReply(reply: string, items: Item[], questions: ClientQuestion[]): Array<{ itemId: string; text: string }> {
  const numbered = [...reply.matchAll(/(?:^|\n)\s*(?:q\s*)?(\d+)\s*(?:[.)\-:]|:\s*)\s*([^\n]+)/gi)];
  if (!numbered.length) return splitReply(reply, items);
  const used = new Set<string>();
  return numbered.flatMap(match => {
    const question = questions[Number(match[1]) - 1];
    const text = match[2].trim();
    if (!question || !text || used.has(question.itemId)) return [];
    used.add(question.itemId);
    return [{ itemId: question.itemId, text }];
  });
}
