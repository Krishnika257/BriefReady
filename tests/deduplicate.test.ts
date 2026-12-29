import { describe, expect, it } from 'vitest';
import { analyse } from '../lib/rules';
import { briefText } from '../lib/briefTemplate';
import { clientQuestions } from '../lib/questions';
import type { Item } from '../lib/types';

describe('duplicate findings', () => {
  it('keeps the bakery menu page once and does not extract menu text as a deliverable', () => {
    const items = analyse('Build a modern website for my bakery quickly. Need a menu page and contact form. Menu. Menu. We will provide the menu text.');
    const deliverables = items.filter(i => i.category === 'deliverable');
    expect(deliverables.map(i => i.text)).toEqual(['Bakery website', 'Menu page']);
    expect(items.some(i => i.category === 'responsibility' && i.text.includes('menu text'))).toBe(true);
    expect(briefText(items)).toContain('**Deliverables:** Bakery website; Menu page');
  });

  it('keeps a standalone menu and distinct pages', () => {
    expect(analyse('Need a menu. Need an about page and a contact page.').filter(i => i.category === 'deliverable').map(i => i.text))
      .toEqual(['Menu', 'About page', 'Contact page']);
  });

  it('asks the same question only once before applying the five question limit', () => {
    const items: Item[] = ['a', 'b'].map(id => ({ id, category: 'date', text: 'Deadline', status: 'unclear', source: 'rule', blocking: true, quote: { text: 'quickly', start: 0, end: 7 } }));
    expect(clientQuestions(items)).toHaveLength(1);
  });
});
