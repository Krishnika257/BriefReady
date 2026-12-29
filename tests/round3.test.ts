import { describe, expect, it } from 'vitest';
import { detectConflicts, itemsForBrief } from '../lib/conflicts';
import { briefText } from '../lib/briefTemplate';
import { analyse } from '../lib/rules';
import { emptyLibrary, emptyWorkspace, makeProject, readLibrary, saveWorkspace } from '../lib/projects';
import { seedProjects } from '../lib/seeds';

describe('conflict review', () => {
  it('requires a selection for competing delivery dates and keeps kickoff separate', () => {
    const text = 'Kickoff on 11 January 2027. Launch by 22 February 2027. Actually launch by 1 March 2027.';
    const items = analyse(text), conflicts = detectConflicts(text, items);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].label).toBe('Delivery date');
    const pending = briefText(itemsForBrief(items, conflicts, {}));
    expect(pending).not.toContain('22 February');
    expect(pending).not.toContain('1 March');
    const resolved = briefText(itemsForBrief(items, conflicts, { [conflicts[0].id]: conflicts[0].choices[1].id }));
    expect(resolved).toContain('1 March 2027');
    expect(resolved).not.toContain('22 February');
  });

  it('compares scope and responsibility statements', () => {
    const text = 'Include a booking form. Exclude the booking form. We will provide photos. You will provide photos.';
    const conflicts = detectConflicts(text, analyse(text));
    expect(conflicts.map(c => c.label)).toEqual(expect.arrayContaining(['Scope of booking form', 'Who provides photos']));
  });

  it('preserves the year in extracted dates and detects different page counts', () => {
    const text = 'Launch by 22 February 2027. Need 5 pages. Include 6 pages.';
    const items = analyse(text);
    expect(items.some(item => item.category === 'date' && item.text.includes('2027'))).toBe(true);
    expect(detectConflicts(text, items).some(conflict => conflict.label === 'Number of pages')).toBe(true);
  });
});

describe('project library', () => {
  it('saves edits to the active project without overwriting another project', () => {
    const first = makeProject('Bakery', { ...emptyWorkspace(), text: 'Build a bakery website.' });
    const second = makeProject('Clinic');
    const library = { ...emptyLibrary(), activeId: second.id, projects: [first, second] };
    const saved = saveWorkspace(library, { ...emptyWorkspace(), text: 'Redesign the clinic.' });
    expect(saved.projects[0].workspace.text).toBe('Build a bakery website.');
    expect(saved.projects[1].workspace.text).toBe('Redesign the clinic.');
    expect(readLibrary(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  });

  it('creates an autosaved project only when there is work', () => {
    const empty = emptyLibrary();
    expect(saveWorkspace(empty, emptyWorkspace())).toBe(empty);
    const saved = saveWorkspace(empty, { ...emptyWorkspace(), text: 'Need a website.' });
    expect(saved.projects).toHaveLength(1);
    expect(saved.activeId).toBe(saved.projects[0].id);
  });

  it('restores a project from the seed data', () => {
    const library = seedProjects(emptyLibrary());
    const project = library.projects.find(p => p.id === library.activeId);
    expect(project).toBeDefined();
    expect(project!.workspace.text).toContain('website');
  });

  it('creates six projects with the first seed and does not duplicate or overwrite with the second seed', () => {
    const libraryAfterFirstSeed = seedProjects(emptyLibrary());
    expect(libraryAfterFirstSeed.projects).toHaveLength(6);
    const activeProjectId = libraryAfterFirstSeed.activeId;

    const libraryAfterSecondSeed = seedProjects(libraryAfterFirstSeed);
    expect(libraryAfterSecondSeed.projects).toHaveLength(6);
    expect(libraryAfterSecondSeed.activeId).toBe(activeProjectId);
  });
});
