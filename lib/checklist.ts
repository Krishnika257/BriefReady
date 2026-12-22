import type { Item } from './types';
export const checklist = [
 {key:'pages', label:'Pages and deliverables', category:'deliverable', blocking:true},
 {key:'features', label:'Core features', category:'feature', blocking:true},
 {key:'content', label:'Who provides the content?', category:'responsibility', blocking:true},
 {key:'deadline', label:'Deadline', category:'date', blocking:true},
 {key:'done', label:'Definition of done', category:'decision', blocking:true},
 {key:'revisions', label:'Revision rounds', category:'decision', blocking:false},
] as const;
export function addMissingItems(items: Item[]): Item[] { return [...items, ...checklist.filter(c=>!items.some(i=>i.category===c.category && i.status!=='missing')).map(c=>({id:`missing-${c.key}`,category:c.category,text:c.label,status:'missing' as const,source:'rule' as const,blocking:c.blocking}))]; }
