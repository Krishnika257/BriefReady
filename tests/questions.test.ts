import { describe, expect, it } from 'vitest';
import { briefText } from '../lib/briefTemplate';
import { clientQuestions, plainQuestions } from '../lib/questions';
import type { Item } from '../lib/types';

const item = (id: string, text: string, category: Item['category'], blocking = true, quote?: string): Item => ({
  id, text, category, blocking, status: 'unclear', source: 'rule', ...(quote ? { quote: { text: quote, start: 0, end: quote.length } } : {}),
});

describe('client questions', () => {
  it('keeps item IDs and orders blocking checklist gaps before revisions', () => {
    const questions = clientQuestions([
      item('revisions', 'Revision rounds', 'decision', false),
      item('deadline', 'Deadline', 'date'),
      item('pages', 'Pages and deliverables', 'deliverable'),
      item('ordering', 'Online ordering', 'feature'),
    ]);
    expect(questions.map(question => question.itemId)).toEqual(['pages', 'ordering', 'deadline', 'revisions']);
    expect(questions[1].text).toBe('Is online ordering part of this version?');
    expect(questions[2].text).toBe('On what date must the website be live?');
  });

  it('uses fork-card wording and produces paste-ready numbered text', () => {
    const items = [item('style', 'Visual style', 'decision', false, 'modern')];
    expect(clientQuestions(items)[0].text).toContain("Which of these is closest to what you mean by 'modern'?");
    expect(plainQuestions(items)).toMatch(/^1\. /);
  });

  it('uses the numbered question list in the brief, including edits', () => {
    const items = [item('deadline', 'Deadline', 'date')];
    expect(briefText(items, { deadline: 'Please give the launch date.' })).toContain('1. Please give the launch date.');
    expect(briefText(items)).toContain('## Open questions');
  });
});
