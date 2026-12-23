import { describe, expect, it } from 'vitest';
import { assumptionsMessage } from '../lib/assumptions';
import type { Item } from '../lib/types';

const item = (id: string, category: Item['category'], status: Item['status'] = 'missing'): Item => ({ id, category, text: id, status, source: 'rule', blocking: true });

describe('start-anyway assumptions', () => {
  it('uses checklist defaults and a visible date placeholder without changing items', () => {
    const items = [item('missing-deadline', 'date'), item('missing-content', 'responsibility')];
    expect(assumptionsMessage(items)).toContain('by [date]');
    expect(assumptionsMessage(items)).toContain('no fixed launch date');
    expect(items.every(value => value.status === 'missing')).toBe(true);
  });

  it('uses the entered date and ignores confirmed items', () => {
    const message = assumptionsMessage([item('missing-pages', 'deliverable'), item('done', 'decision', 'confirmed')], '30 June');
    expect(message).toContain('by 30 June');
    expect(message).toContain('agreed pages');
    expect(message).not.toContain('current mobile');
  });
});
