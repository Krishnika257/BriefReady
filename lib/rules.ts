import type { Item } from './types';
import { addMissingItems } from './checklist';
import { proofLock } from './proofLock';
const hedges=/\b(maybe|might|could|possibly|perhaps|later|asap|quickly|soon|modern|simple|easy|fast)\b/i;
const patterns: {category: Item['category']; re: RegExp; blocking: boolean}[]=[
 {category:'deliverable',re:/\b(?:need|want|build|create|include|make)\b[^.!?\n]{0,100}\b(?:page|pages|site|website|screen|screens|app|logo|menu)\b[^.!?\n]*/gi,blocking:true},
 {category:'feature',re:/\b(?:need|want|include|with|add)\b[^.!?\n]{0,100}\b(?:form|ordering|payment|search|login|booking|gallery|checkout|feature)\b[^.!?\n]*/gi,blocking:true},
 {category:'date',re:/\b(?:by|before|due|deadline|in)\s+(?:\w+(?:\s+\w+)?)(?:\s+\d{4})?\b/gi,blocking:true},
 {category:'responsibility',re:/\b(?:you|we|client|i)\s+(?:will|provide|supply|send|write)[^.!?\n]{0,90}/gi,blocking:true},
 {category:'constraint',re:/\bno\s+(?:payment|login|database|email|ordering|revisions?)[^.!?\n]*/gi,blocking:false},
];
export function analyse(text:string):Item[]{const out:Item[]=[]; for(const p of patterns){for(const m of text.matchAll(p.re)){const quote=m[0].trim(), start=m.index??0; const status=hedges.test(quote)?'unclear':'confirmed'; out.push({id:`rule-${start}-${out.length}`,category:p.category,text:quote,status,quote:{text:quote,start,end:start+m[0].length},source:'rule',blocking:p.blocking});}} return proofLock(addMissingItems(out),text);}
export function uncoveredSentences(text:string,items:Item[]):string[]{return text.split(/(?<=[.!?])\s+|\n+/).filter(s=>s.trim()&&!items.some(i=>i.quote&&s.includes(i.quote.text)));}
