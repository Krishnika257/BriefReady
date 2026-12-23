import type { Item } from './types';
import { addMissingItems } from './checklist';
import { proofLock } from './proofLock';

const hedge = /\b(maybe|might|could|possibly|perhaps|later|asap|quickly|soon|modern|simple|easy|fast|aiming to|rough)\b/i;
const dateWords = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const patterns: Array<{ category: Item['category']; re: RegExp; blocking: boolean }> = [
 {category:'deliverable',re:/\b(?:need|want|build|create|include|make|redesign|design)\b[^.!?\n]{0,140}\b(?:page|pages|site|website|screen|screens|app|logo|menu)\b[^.!?\n]*/gi,blocking:true},
 {category:'feature',re:/\b(?:need|want|include|with|add|set(?:ting)? up)\b[^.!?\n]{0,140}\b(?:form|ordering|payment|search|login|booking|gallery|checkout|feature|chat|analytics|optimization|seo)\b[^.!?\n]*/gi,blocking:true},
 {category:'date',re:new RegExp(`\\b(?:kickoff|start|launch|finish|deadline|by|before|on)\\s+(?:(?:on|by)\\s+)?(?:\\d{1,2}(?:st|nd|rd|th)?\\s+${dateWords}|${dateWords}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?|\\d{1,2}[/-]\\d{1,2}[/-]\\d{2,4}|Friday|Monday|Tuesday|Wednesday|Thursday|Saturday|Sunday|\\d+\\s+weeks?)`, 'gi'),blocking:true},
 {category:'date',re:new RegExp(`\\b(?:kickoff|launch|deadline|by)\\s+(?:on\\s+)?(?:${dateWords}\\s+\\d{1,2}(?:,?\\s+\\d{4})?|\\d{1,2}\\s+${dateWords}(?:\\s+\\d{4})?)`, 'gi'),blocking:true},
 {category:'responsibility',re:/\b(?:you|we|client|i)\s+(?:will|provide|supply|send|write)[^.!?\n]{0,90}/gi,blocking:true},
 {category:'constraint',re:/(?:₹|Rs\.?|INR)\s?[\d,]+\s*(?:[-–—]|to)\s*(?:₹|Rs\.?|INR)?\s?[\d,]+/gi,blocking:false},
 {category:'constraint',re:/\bno\s+(?:payment|login|database|email|ordering|revisions?)[^.!?\n]*/gi,blocking:false},
 {category:'feature',re:/\b(?:maybe|might|could|perhaps)\b[^.!?\n]{0,100}/gi,blocking:true},
];

export function analyse(text: string): Item[] {
 const out: Item[]=[]; const seen=new Set<string>();
 const add=(category:Item['category'],quote:string,index:number,blocking:boolean)=>{
  const q=quote.trim(); if(!q)return; const key=`${category}:${q.toLowerCase()}`;if(seen.has(key))return;seen.add(key);
  const status=hedge.test(q)?'unclear':'confirmed';out.push({id:`rule-${index}-${out.length}`,category,text:q,status,quote:{text:q,start:index,end:index+q.length},source:'rule',blocking});
 };
 // Extract compact scope bullets into a deliverable and separate feature items.
 const scopeRe=/\bScope\s*:\s*([^\n]+)/gi;
 for(const match of text.matchAll(scopeRe)){
  const raw=match[1];const base=(match.index??0)+match[0].indexOf(raw);
  const pages=raw.match(/\b\d+\s+pages?\s*(?:\([^)]*\))?/i);
  let featureText=raw;
  if(pages?.index!==undefined){add('deliverable',pages[0].trim(),base+pages.index,true);featureText=raw.slice(0,pages.index)+' '.repeat(pages[0].length)+raw.slice(pages.index+pages[0].length);}
  const clauses=featureText.split(/,(?![^()]*\))/).flatMap(part=>part.split(/\s+and\s+/i));
  for(const clause of clauses){const q=clause.trim().replace(/^[-–•]\s*/,'');if(!q||/^\d+\s+pages?$/i.test(q)||/^\([^)]*\)$/.test(q))continue;const idx=raw.indexOf(clause);const cat=/page|website|site|screen/i.test(q)?'deliverable':'feature';add(cat,q,base+idx+(clause.length-clause.trimStart().length),true);}
 }
 // Goals are explicit outcomes, not missing feature requirements.
 for(const match of text.matchAll(/\bGoal\s*:\s*([^\n]+)/gi)){const q=match[1].trim();add('decision',q,(match.index??0)+match[0].indexOf(q),true);}
 for(const p of patterns){for(const m of text.matchAll(p.re)){add(p.category,m[0],m.index??0,p.blocking);}}
 const dates=out.filter(i=>i.category==='date');const dateConflict=/\b(actually|instead|correction|but)\b/i.test(text)||(text.match(/\b(?:by|deadline|due)\b/gi)||[]).length>1;if(dateConflict&&dates.length>1&&new Set(dates.map(i=>i.quote?.text.toLowerCase())).size>1)for(const i of dates)i.status='unclear';
 return proofLock(addMissingItems(out),text);
}
export function uncoveredSentences(text:string,items:Item[]):string[]{return text.split(/(?<=[.!?])\s+|\n+/).filter(s=>s.trim()&&!items.some(i=>i.quote&&s.includes(i.quote.text)));}
