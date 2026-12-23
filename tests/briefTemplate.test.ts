import { describe, expect, it } from 'vitest';
import { briefText } from '../lib/briefTemplate';
import type { Item } from '../lib/types';

const item = (id: string, text: string, category: Item['category'], blocking = false): Item => ({
  id, text, category, blocking, status: 'missing', source: 'rule',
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
    expect(brief).toContain('## Client questions');
    expect((brief.match(/^- /gm) || [])).toHaveLength(5);
    expect(brief.indexOf('What must be true')).toBeLessThan(brief.indexOf('How many revision rounds'));
  });
});
