import type { Item } from './types';

export type ConflictChoice = {
  id: string;
  value: string;
  quote: string;
  start: number;
  end: number;
  itemIds: string[];
};
export type BriefConflict = {
  id: string;
  category: 'date' | 'feature' | 'deliverable' | 'responsibility';
  label: string;
  choices: ConflictChoice[];
};
export type ConflictResolutions = Record<string, string>;

type Claim = ConflictChoice & { key: string; label: string; category: BriefConflict['category'] };
const months = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const monthPattern = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const datePattern = new RegExp(`\\b(?:\\d{4}-\\d{2}-\\d{2}|\\d{1,2}[/-]\\d{1,2}[/-]\\d{2,4}|\\d{1,2}(?:st|nd|rd|th)?\\s+${monthPattern}(?:\\s+\\d{4})?|${monthPattern}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?|(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday))\\b`, 'gi');

function hash(value: string) {
  let n = 2166136261;
  for (let i = 0; i < value.length; i++) n = Math.imul(n ^ value.charCodeAt(i), 16777619);
  return (n >>> 0).toString(36);
}
function normalizeDate(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-');
    return { kind: 'calendar', value: `${Number(month)}-${Number(day)}-${year}` };
  }
  if (/^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(value)) return { kind: 'numeric', value: value.replace(/[/-]/g, '-') };
  const month = value.match(new RegExp(monthPattern, 'i'))?.[0];
  if (!month) return { kind: 'weekday', value: value.toLowerCase() };
  const day = value.match(/\b\d{1,2}(?:st|nd|rd|th)?\b/i)?.[0].replace(/\D/g, '');
  const year = value.match(/\b\d{4}\b/)?.[0] ?? '';
  return { kind: 'calendar', value: `${months.indexOf(month.slice(0, 3).toLowerCase()) + 1}-${day}${year ? `-${year}` : ''}` };
}
function dateRole(prefix: string): string | undefined {
  const roles = [...prefix.matchAll(/\b(kickoff|kick.off|start|begin|launch|go.live|deadline|deliver|delivery|finish|complete|due)\b/gi)];
  const role = roles[roles.length - 1]?.[0].toLowerCase();
  if (!role) return /\b(?:by|before)\s*$/i.test(prefix) ? 'delivery' : undefined;
  return /kick|start|begin/.test(role) ? 'start' : 'delivery';
}
function normalizeSubject(value: string) {
  return value.toLowerCase().replace(/\b(?:the|a|an|all|final|for|by|our|your|needed|required)\b/g, ' ').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Finds comparable claims in the original text. Distinct milestones are kept separate. */
export function detectConflicts(original: string, items: Item[]): BriefConflict[] {
  const claims: Claim[] = [];
  function add(key: string, label: string, category: Claim['category'], value: string, quote: string, start: number, anchorStart = start, anchorEnd = start + quote.length) {
    const end = start + quote.length;
    const itemIds = items.filter(item => item.quote && item.source !== 'user-edit' && item.quote.start < anchorEnd && item.quote.end > anchorStart &&
      (item.category === category || (category === 'feature' && (item.category === 'constraint' || item.category === 'deliverable')) || (category === 'deliverable' && item.category === 'feature'))).map(item => item.id);
    const id = hash(`${key}|${value}|${start}|${quote}`);
    claims.push({ key, label, category, id, value, quote, start, end, itemIds });
  }
  for (const sentence of original.matchAll(/[^.!?;\n]+[.!?;]?/g)) {
    const line = sentence[0];
    const offset = sentence.index ?? 0;
    for (const match of line.matchAll(datePattern)) {
      const pos = match.index ?? 0;
      // Limit role lookup to the current clause, including comma-separated milestones.
      const prefix = line.slice(0, pos).split(/[,;]|\band\b/i).pop() ?? '';
      const role = dateRole(prefix);
      if (!role) continue;
      const date = normalizeDate(match[0]);
      const roleStart = prefix.search(/\b(?:kickoff|kick.off|start|begin|launch|go.live|deadline|deliver|delivery|finish|complete|due|by|before)\b/i);
      const earlierDate = [...prefix.matchAll(datePattern)].length > 0;
      const quoteStart = roleStart < 0 || earlierDate ? pos : pos - prefix.length + roleStart;
      add(`date:${role}:${date.kind}`, role === 'start' ? 'Project start date' : 'Delivery date', 'date', date.value, line.slice(quoteStart, pos + match[0].length), offset + quoteStart, offset + pos, offset + pos + match[0].length);
    }
    for (const match of line.matchAll(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+pages?\b/gi)) {
      const words: Record<string, string> = { one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9',ten:'10' };
      add('scope:page-count', 'Number of pages', 'deliverable', words[match[1].toLowerCase()] ?? match[1], match[0], offset + (match.index ?? 0));
    }
    for (const match of line.matchAll(/\b(include|includes|including|require|requires|need|needs|want|wants|exclude|excludes|excluding|omit|omits|no)\s+(?:an?\s+|the\s+)?([a-z][a-z\s-]{1,55}?)(?=\s+(?:and|but|or|is|are|for|in|from)\b|[,.:;!?]|$)/gi)) {
      const subject = normalizeSubject(match[2]);
      if (!subject || /^pages?$/.test(subject)) continue;
      const excluded = /^(?:exclud|omit|no)/i.test(match[1]);
      add(`scope:${subject}`, `Scope of ${subject}`, 'feature', excluded ? 'excluded' : 'included', match[0], offset + (match.index ?? 0));
    }
    for (const match of line.matchAll(/\b(?:the\s+)?([a-z][a-z\s-]{1,55}?)\s+(?:is|are|will be)\s+(in scope|out of scope|included|excluded|not needed|required)\b/gi)) {
      const subject = normalizeSubject(match[1]);
      if (subject) add(`scope:${subject}`, `Scope of ${subject}`, 'feature', /^(?:out|excluded|not)/i.test(match[2]) ? 'excluded' : 'included', match[0], offset + (match.index ?? 0));
    }
    for (const match of line.matchAll(/\b(we|you|i|(?:the\s+)?client|(?:the\s+)?(?:agency|studio|team|developer|designer))\s+(?:will\s+|shall\s+)?(?:provide[ s]?|suppl(?:y|ies)|send[ s]?|write[ s]?|prepare[ s]?|deliver[ s]?)\s+(?:the\s+|all\s+)?([a-z][a-z\s-]{1,55}?)(?=\s+(?:by|before|on|and|but)\b|[,.:;!?]|$)/gi)) {
      const actor = /^(?:we|i|(?:the\s+)?client)$/i.test(match[1]) ? 'client' : /^(?:you|(?:the\s+)?(?:agency|studio|developer|designer))$/i.test(match[1]) ? 'studio' : normalizeSubject(match[1]);
      const subject = normalizeSubject(match[2]);
      if (subject) add(`responsibility:${subject}`, `Who provides ${subject}`, 'responsibility', actor, match[0], offset + (match.index ?? 0));
    }
  }
  const groups = new Map<string, Claim[]>();
  for (const claim of claims) groups.set(claim.key, [...(groups.get(claim.key) ?? []), claim]);
  return [...groups.entries()].flatMap(([key, group]) => {
    const byValue = new Map<string, Claim>();
    for (const claim of group) {
      const previous = byValue.get(claim.value);
      byValue.set(claim.value, previous ? { ...previous, itemIds: [...new Set([...previous.itemIds, ...claim.itemIds])] } : claim);
    }
    const distinct = [...byValue.values()];
    if (distinct.length < 2) return [];
    // A year omitted in one statement does not contradict the same day and month.
    if (key.endsWith(':calendar') && distinct.every(c => c.value.split('-').slice(0, 2).join('-') === distinct[0].value.split('-').slice(0, 2).join('-')) && new Set(distinct.map(c => c.value.split('-')[2]).filter(Boolean)).size < 2) return [];
    const choices = distinct.map(({ id, value, quote, start, end, itemIds }) => ({ id, value, quote, start, end, itemIds }));
    return [{ id: hash(`${key}|${choices.map(c => c.id).join('|')}`), category: group[0].category, label: group[0].label, choices }];
  });
}

/** Excludes competing findings until a user selects a source for each conflict. */
export function itemsForBrief(items: Item[], conflicts: BriefConflict[], resolutions: ConflictResolutions): Item[] {
  const affected = new Set(conflicts.flatMap(conflict => conflict.choices.flatMap(choice => choice.itemIds)));
  const result = items.filter(item => !affected.has(item.id));
  for (const conflict of conflicts) {
    const choice = conflict.choices.find(c => c.id === resolutions[conflict.id]);
    if (choice) {
      const category: Item['category'] = conflict.category === 'feature' && choice.value === 'excluded' ? 'constraint'
        : conflict.category === 'feature' && items.some(item => choice.itemIds.includes(item.id) && item.category === 'deliverable') ? 'deliverable' : conflict.category;
      result.push({ id: `resolved-${conflict.id}`, category, text: choice.quote, status: 'confirmed', source: 'user-edit', blocking: true, quote: { text: choice.quote, start: choice.start, end: choice.end } });
    }
  }
  return result;
}
