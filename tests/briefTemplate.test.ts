import { describe, expect, it } from 'vitest';
import { briefText, plainBrief } from '../lib/briefTemplate';
import type { Item } from '../lib/types';

const item = (id: string, text: string, category: Item['category'], blocking = false): Item => ({
  id, text, category, blocking, status: 'missing', source: 'rule',
});

describe('complete brief template snapshots', () => {
  const confirmed = (id: string, text: string, category: Item['category'], proposed = false): Item => ({
    id, text, category, blocking: false, status: 'confirmed', source: 'rule', proposed,
  });
  const items = [
    confirmed('deliverable', 'Five-page website', 'deliverable'),
    confirmed('feature', 'Contact form', 'feature'),
    confirmed('deadline', 'Launch by Friday', 'date'),
    confirmed('content', 'Client provides copy', 'responsibility'),
    confirmed('done', 'Forms work on mobile', 'decision'),
    confirmed('revisions', 'Two revision rounds', 'decision'),
    confirmed('constraint', 'No login', 'constraint'),
    confirmed('proposed', 'Unapproved blog', 'feature', true),
  ];

  it('renders every agreed field and omits proposed points', () => {
    expect(briefText(items)).toMatchInlineSnapshot(`
      "# Project brief

      **Deliverables:** Five-page website

      **Features:** Contact form

      **Deadline:** Launch by Friday

      **Content and responsibilities:** Client provides copy

      **Definition of done:** Forms work on mobile

      **Revision rounds:** Two revision rounds

      **Constraints:** No login

      ## Open questions
      To be confirmed"
    `);
  });

  it('renders the matching plain-text snapshot', () => {
    expect(plainBrief(items)).toMatchInlineSnapshot(`
      "Project brief

      Deliverables: Five-page website

      Features: Contact form

      Deadline: Launch by Friday

      Content and responsibilities: Client provides copy

      Definition of done: Forms work on mobile

      Revision rounds: Two revision rounds

      Constraints: No login

      Open questions
      To be confirmed"
    `);
  });
});

describe('project brief template', () => {
  it('includes dedicated completion and revision fields plus five blocker-first client questions', () => {
    const items = [
      item('revision', 'Revision rounds', 'decision'),
      item('done', 'Definition of done', 'decision', true),
      item('deadline', 'Deadline', 'date', true),
      item('scope', 'Pages and deliverables', 'deliverable', true),
      item('features', 'Core features', 'feature', true),
      item('content', 'Who provides the content?', 'responsibility', true),
    ];
    const brief = briefText(items);
    expect(brief).toContain('**Definition of done:**');
    expect(brief).toContain('**Revision rounds:**');
    expect(brief).toContain('## Open questions');
    expect((brief.match(/^\d+\. /gm) || [])).toHaveLength(5);
    expect(brief).toContain('What must work for you to call the project finished?');
    expect(brief).not.toContain('How many rounds of revisions are included?');
  });
});
