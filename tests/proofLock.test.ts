import { describe, expect, it } from 'vitest';
import { proofLock } from '../lib/proofLock';
import type { Item } from '../lib/types';
const item: Item = { id:'1',category:'feature',text:'5 pages',status:'confirmed',quote:{text:'five pages',start:0,end:11},source:'rule',blocking:true };
describe('Proof Lock',()=>{
 it('downgrades an item when its quote is absent',()=>expect(proofLock([{...item,quote:{text:'missing',start:0,end:7}}],'five pages')[0].status).toBe('unclear'));
 it('downgrades unsupported numbers',()=>expect(proofLock([{...item,text:'6 pages'}],'five pages')[0].status).toBe('unclear'));
 it('keeps a matching quote confirmed despite spacing and case',()=>expect(proofLock([{...item,text:'five pages',quote:{text:'five  pages',start:0,end:11}}],'FIVE pages')[0].status).toBe('confirmed'));
});
