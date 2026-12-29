import type { Item } from './types';
import { addMissingItems } from './checklist';
import { proofLock } from './proofLock';
import { detectConflicts } from './conflicts';
import { uniqueItems } from './deduplicate';

const tentative = /\b(?:maybe|might|possibly|perhaps|later|asap|soon|rough)\b|\bcould\b(?!\s+you\b)/i;
const dateWords = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const vagueWords: Array<{ re: RegExp; text: string; category: Item['category']; blocking: boolean }> = [
  { re: /\bmodern\b/gi, text: 'Visual style', category: 'decision', blocking: false },
  { re: /\bquickly\b/gi, text: 'Deadline', category: 'date', blocking: true },
  { re: /\bsimple\b/gi, text: 'Scope should be simple', category: 'decision', blocking: false },
  { re: /\bfast\b/gi, text: 'Performance expectation', category: 'decision', blocking: false },
  { re: /\beasy(?:\s+to\s+use)?\b/gi, text: 'Ease of use', category: 'decision', blocking: false },
];

function sentences(text: string) {
  return [...text.matchAll(/[^.!?\n]+(?:[.!?]+|$)/g)].map(match => ({ text: match[0], start: match.index ?? 0 }));
}

function categoryPriority(category: Item['category']) {
  return ({ constraint: 5, responsibility: 4, date: 4, feature: 3, deliverable: 2, decision: 1 } as const)[category];
}

export function analyse(text: string): Item[] {
  const out: Item[] = [];
  const bySpan = new Map<string, number>();
  const add = (category: Item['category'], label: string, quote: string, start: number, blocking: boolean, forceUnclear = false) => {
    const evidence = quote.trim();
    if (!evidence) return;
    const evidenceStart = start + quote.indexOf(evidence);
    const key = `${evidenceStart}:${evidenceStart + evidence.length}`;
    const sentence = sentences(text).find(s => evidenceStart >= s.start && evidenceStart < s.start + s.text.length)?.text ?? evidence;
    const item: Item = { id: `rule-${evidenceStart}-${out.length}`, category, text: label, status: forceUnclear || tentative.test(sentence) ? 'unclear' : 'confirmed', quote: { text: evidence, start: evidenceStart, end: evidenceStart + evidence.length }, source: 'rule', blocking };
    const previous = bySpan.get(key);
    if (previous === undefined) { bySpan.set(key, out.length); out.push(item); return; }
    if (categoryPriority(category) > categoryPriority(out[previous].category)) out[previous] = item;
  };

  for (const sentence of sentences(text)) {
    const value = sentence.text;
    for (const vague of vagueWords) for (const match of value.matchAll(vague.re)) add(vague.category, vague.text, match[0], sentence.start + (match.index ?? 0), vague.blocking, true);
    for (const match of value.matchAll(/\b(?:maybe|might|could|perhaps)\s+(?:add\s+)?(?:a\s+)?blog(?:\s+later)?\b/gi)) add('feature', 'Blog', match[0], sentence.start + (match.index ?? 0), true, true);
    for (const match of value.matchAll(/\bWhatsApp\s+chat\s+button\b/gi)) add('feature', 'WhatsApp chat button', match[0], sentence.start + (match.index ?? 0), true);
    for (const match of value.matchAll(/\bwebsite\s+for\s+(?:my|our|the)\s+([\w-]+)/gi)) {
      const business = match[1][0].toUpperCase() + match[1].slice(1).toLowerCase();
      add('deliverable', `${business} website`, match[0], sentence.start + (match.index ?? 0), true);
    }
    for (const match of value.matchAll(/\b(?:a|an|the)?\s*([\w-]+)\s+pages?\b/gi)) add('deliverable', /\d/.test(match[1]) ? `${match[1]} pages` : `${match[1][0].toUpperCase() + match[1].slice(1)} page`, match[0], sentence.start + (match.index ?? 0), true);
    for (const match of value.matchAll(/\b(?:a|an)?\s*(contact\s+form|booking\s+form|appointment\s+request\s+form|menu)\b/gi)) {
      const phrase = match[1];
      if (/^menu$/i.test(phrase) && /^\s+(?:pages?|text|content|photos|copy|images)\b/i.test(value.slice((match.index ?? 0) + match[0].length))) continue;
      if (/^menu$/i.test(phrase) && /\b(?:provide|supply|send|write|prepare)\b/i.test(value.slice(0, match.index))) continue;
      add(/form/i.test(phrase) ? 'feature' : 'deliverable', phrase[0].toUpperCase() + phrase.slice(1), match[0], sentence.start + (match.index ?? 0), true);
    }
    if (/\bonline ordering\b/i.test(value)) add('feature', 'Online ordering', value.trim().replace(/[.!?]+$/, ''), sentence.start, true);
    for (const match of value.matchAll(/\b(?:payment|search|login|booking|gallery|checkout|chat|analytics|seo)\b/gi)) add('feature', match[0].replace(/\b\w/g, char => char.toUpperCase()), match[0], sentence.start + (match.index ?? 0), true);
    for (const match of value.matchAll(new RegExp(`\\b(?:kickoff|start|launch|finish|deliver|deadline|by|before|on)\\s+(?:(?:on|by)\\s+)?(?:\\d{4}-\\d{2}-\\d{2}|\\d{1,2}(?:st|nd|rd|th)?\\s+${dateWords}(?:\\s+\\d{4})?|${dateWords}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?|\\d{1,2}[/-]\\d{1,2}[/-]\\d{2,4}|Friday|Monday|Tuesday|Wednesday|Thursday|Saturday|Sunday|\\d+\\s+weeks?)`, 'gi'))) add('date', match[0], match[0], sentence.start + (match.index ?? 0), true);
    for (const match of value.matchAll(/\b(?:we|client|i|you)\s+(?:will\s+)?(?:provide|supply|send|write)\s+[^.!?\n]+/gi)) add('responsibility', match[0], match[0], sentence.start + (match.index ?? 0), true);
    for (const match of value.matchAll(/\bno\s+(?:payment|login|database|email|ordering|revisions?)[^.!?\n]*/gi)) add('constraint', match[0], match[0], sentence.start + (match.index ?? 0), false);
    for (const match of value.matchAll(/(?:₹|Rs\.?|INR)\s?[\d,]+\s*(?:[-–—]|to)\s*(?:₹|Rs\.?|INR)?\s?[\d,]+/gi)) add('constraint', match[0], match[0], sentence.start + (match.index ?? 0), false);
    for (const match of value.matchAll(/\b(?:build|create|need|want|make|redesign|design)\s+(?:a|an)?\s*([\w-]+\s+)?(?:website|site|app|logo)\b/gi)) {
      const quote = match[0];
      if (!/website\s+for/i.test(value)) add('deliverable', quote.replace(/^\w+\s+/i, ''), quote, sentence.start + (match.index ?? 0), true);
    }
    for (const match of value.matchAll(/\b(?:kapde|kapda|kapdon)\s+ki\s+(?:dukaan|dukhan|shop)\b/gi)) {
      add('deliverable', 'Clothing shop website', match[0], sentence.start + (match.index ?? 0), true);
    }
    for (const match of value.matchAll(/\b(?:Holi|holi)\s+(?:se|tak|pahle|pehle|pahale)\b/gi)) {
      add('date', 'Before Holi', match[0], sentence.start + (match.index ?? 0), true);
    }
    for (const match of value.matchAll(/\b(?:project|plan)\s*(?:1|one|pehla|ek|first)\s*[:.-]?/gi)) {
      const quote = match[0].trim();
      add('decision', 'Project 1 scope', quote, sentence.start + (match.index ?? 0), false, true);
    }
    for (const match of value.matchAll(/\b(?:project|plan)\s*(?:2|two|doosra|dusra|second)\s*[:.-]?/gi)) {
      const quote = match[0].trim();
      add('decision', 'Project 2 scope', quote, sentence.start + (match.index ?? 0), false, true);
    }
  }
  const result = proofLock(addMissingItems(uniqueItems(out)), text);
  const disputed = new Set(detectConflicts(text, result).flatMap(conflict => conflict.choices.flatMap(choice => choice.itemIds)));
  return result.map(item => disputed.has(item.id) && item.status === 'confirmed' ? { ...item, status: 'unclear' } : item);
}

export function uncoveredSentences(text: string, items: Item[]): string[] {
  return sentences(text).map(sentence => sentence.text).filter(sentence => sentence.trim() && !items.some(item => item.quote && sentence.includes(item.quote.text)));
}
