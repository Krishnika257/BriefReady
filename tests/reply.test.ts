import { describe, expect, it } from 'vitest';
import { matchReply } from '../lib/reply';
import type { Item } from '../lib/types';

const item = (id: string): Item => ({ id, category: 'decision', text: 'Definition of done', status: 'missing', source: 'rule', blocking: true });
const questions = [{ itemId: 'one', text: 'Question one?', blocking: true }, { itemId: 'two', text: 'Question two?', blocking: true }];

describe('numbered reply matching', () => {
  it('maps numbered answers to question positions', () => expect(matchReply('1. Friday', [item('one'), item('two')], questions)).toEqual([{ itemId: 'one', text: 'Friday' }]));
  it('accepts mixed numbered formats', () => expect(matchReply('1) Friday\nQ2: Two revision rounds', [item('one'), item('two')], questions)).toEqual([{ itemId: 'one', text: 'Friday' }, { itemId: 'two', text: 'Two revision rounds' }]));
  it('maps only the questions that were answered', () => expect(matchReply('2 - Two revision rounds', [item('one'), item('two')], questions)).toEqual([{ itemId: 'two', text: 'Two revision rounds' }]));
  it('returns no match for unrelated unnumbered text', () => expect(matchReply('Sounds good.', [item('one')], questions)).toEqual([]));
});

describe('conservative unnumbered replies', () => {
  it('matches Friday and explicit online ordering exclusion', () => {
    const deadline: Item = { id: 'deadline', category: 'date', text: 'Deadline', status: 'missing', source: 'rule', blocking: true };
    const ordering: Item = { id: 'ordering', category: 'feature', text: 'Online ordering', status: 'unclear', source: 'rule', blocking: true };
    expect(matchReply('Yes, Friday is fine. No online ordering for now', [deadline, ordering], [])).toEqual([
      { itemId: 'deadline', text: 'Friday' },
      { itemId: 'ordering', text: 'No online ordering for now', excluded: true },
    ]);
  });
});
