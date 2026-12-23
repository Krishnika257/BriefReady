import { describe, expect, it } from 'vitest';
import { plainBrief } from '../lib/briefTemplate';
import { proofLock } from '../lib/proofLock';
import { analyse } from '../lib/rules';
import type { Item } from '../lib/types';

const bakery = 'Build a modern website for my bakery quickly. Need a menu page and contact form. Maybe online ordering later. We will provide the menu text. Could you finish by Friday?';

describe('phase 1 regressions', () => {
  it('creates atomic, evidence-backed bakery points without downgrading concrete scope', () => {
    const items = analyse(bakery);
    const find = (text: string) => items.find(item => item.text === text);
    expect(find('Bakery website')).toMatchObject({ status: 'confirmed', quote: { text: 'website for my bakery' } });
    expect(find('Menu page')).toMatchObject({ status: 'confirmed' });
    expect(find('Contact form')).toMatchObject({ status: 'confirmed' });
    expect(find('Visual style')).toMatchObject({ status: 'unclear', quote: { text: 'modern' } });
    expect(find('Deadline')).toMatchObject({ status: 'unclear', quote: { text: 'quickly' } });
    expect(find('Online ordering')).toMatchObject({ status: 'unclear', quote: { text: 'Maybe online ordering later' } });
    expect(items.some(item => item.category === 'responsibility' && item.status === 'confirmed' && item.quote?.text === 'We will provide the menu text')).toBe(true);
    expect(items.some(item => item.category === 'date' && item.status === 'confirmed' && item.quote?.text === 'finish by Friday')).toBe(true);
    expect(proofLock(items, bakery).filter(item => item.status === 'confirmed').every(item => bakery.includes(item.quote?.text ?? ''))).toBe(true);
  });

  it('uses the sentence for tentative language but ignores polite date questions', () => {
    expect(analyse('Maybe add a gallery.').find(item => item.text === 'Gallery')?.status).toBe('unclear');
    expect(analyse('Could you finish by Friday?').find(item => item.category === 'date')?.status).toBe('confirmed');
  });

  it('keeps a source span in its most specific category only', () => {
    const items = analyse('Need a booking form.');
    const sameQuote = items.filter(item => item.quote?.text.toLowerCase() === 'a booking form');
    expect(sameQuote).toHaveLength(1);
    expect(sameQuote[0].category).toBe('feature');
  });

  it('removes markdown markers through plainBrief', () => {
    const items: Item[] = [{ id: 'one', category: 'deliverable', text: 'Website', status: 'confirmed', source: 'rule', blocking: true, quote: { text: 'website', start: 0, end: 7 } }];
    expect(plainBrief(items)).not.toContain('**');
  });
});
