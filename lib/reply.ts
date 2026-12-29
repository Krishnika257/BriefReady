import type { Item } from './types';
import type { ClientQuestion } from './questions';

export type ReplyMatch = { itemId: string; text: string; excluded?: boolean };

/** Split a client's reply into conservative, reviewable matches. */
export function splitReply(reply: string, items: Item[]): ReplyMatch[] {
  const open = items.filter(i => i.status !== 'confirmed');
  const sentences = reply.match(/[^.!?]+(?:[.!?]+|$)/g)?.map(s => s.trim()).filter(Boolean) ?? [];
  const used = new Set<string>();
  const out: ReplyMatch[] = [];

  for (const sentence of sentences) {
    const excluded = /\b(?:no|not|without|exclude|excluded|nahi|nhi)\b/i.test(sentence);

    if (/\b(?:deadline|date|finish|due|Friday|Monday|Tuesday|Wednesday|Thursday|Saturday|Sunday|\d{1,2}(?:st|nd|rd|th)?\b)/i.test(sentence)) {
      const target = open.find(i => !used.has(i.id) && (i.category === 'date' || /deadline|finish|date|live/i.test(i.text)));
      if (target) {
        const answer = sentence.match(/\b(?:Friday|Monday|Tuesday|Wednesday|Thursday|Saturday|Sunday|\d{1,2}(?:st|nd|rd|th)?(?:\s+[A-Za-z]+(?:\s+\d{4})?)?|(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?)\b/i)?.[0];
        if (answer) { used.add(target.id); out.push({ itemId: target.id, text: answer }); continue; }
      }
    }

    const featureTarget = open.find(i => !used.has(i.id) && i.category === 'feature' && new RegExp(`\\b${i.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(sentence));
    if (featureTarget && excluded) {
      used.add(featureTarget.id);
      out.push({ itemId: featureTarget.id, text: sentence, excluded: true });
      continue;
    }

    const rules: Array<[RegExp, RegExp]> = [
      [/content|provide|text|photo|image/i, /\b(provide|send|supply|content|text|photo|image|copy|menu)\b/i],
      [/definition|done|complete|approval/i, /\b(done|complete|approve|approval|works|working|accepted|finished)\b/i],
      [/revision/i, /\b(revision|round|changes|edits?)\b/i],
      [/feature|ordering|payment|form/i, /\b(out of scope|ordering|payment|form|feature|include|exclude|yes|no)\b/i],
      [/page|deliverable/i, /\b(page|screen|site|website|deliverable|include|exclude)\b/i],
    ];
    const target = open.find(i => !used.has(i.id) && rules.some(([targetRe, sentenceRe]) => targetRe.test(i.text) && sentenceRe.test(sentence)));
    if (target) {
      used.add(target.id);
      out.push(excluded && /feature|ordering|payment|form/i.test(target.text)
        ? { itemId: target.id, text: sentence, excluded: true }
        : { itemId: target.id, text: sentence });
    }
  }
  return out;
}

/** Prefer explicit question numbers or use conservative keyword matching. */
export function matchReply(reply: string, items: Item[], questions: ClientQuestion[]): ReplyMatch[] {
  const numbered = [...reply.matchAll(/(?:^|\n)\s*(?:q\s*)?(\d+)\s*(?:[.)\-:]|:\s*)\s*([^\n]+)/gi)];
  if (!numbered.length) return splitReply(reply, items);
  const used = new Set<string>();
  return numbered.flatMap(match => {
    const question = questions[Number(match[1]) - 1];
    const text = match[2].trim();
    if (!question || !text || used.has(question.itemId)) return [];
    used.add(question.itemId);
    const item = items.find(i => i.id === question.itemId);
    const excluded = /\b(?:no|not|without|exclude|excluded|nahi|nhi)\b/i.test(text) && item?.category === 'feature';
    return excluded ? [{ itemId: question.itemId, text, excluded: true }] : [{ itemId: question.itemId, text }];
  });
}
