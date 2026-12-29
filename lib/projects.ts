import type { ChangeLogEntry, Item } from './types';
import type { ConflictResolutions } from './conflicts';
import { detectConflicts, itemsForBrief } from './conflicts';
import { uniqueItems } from './deduplicate';
import { briefText } from './briefTemplate';
import { analyse } from './rules';

export type Workspace = {
  text: string;
  items: Item[];
  aiItems: Item[];
  brief: string;
  changes: ChangeLogEntry[];
  questionOverrides: Record<string, string>;
  resolutions: ConflictResolutions;
  reply: string;
  forkConfirm: Record<string, string>;
  assumptionDate: string;
  requestDirty: boolean;
};
export type SavedProject = { id: string; name: string; createdAt: string; updatedAt: string; workspace: Workspace };
export type ProjectLibrary = { version: 1; activeId: string | null; projects: SavedProject[] };
export const libraryKey = 'briefready-projects-v1';
export const emptyWorkspace = (): Workspace => ({ text: '', items: [], aiItems: [], brief: '', changes: [], questionOverrides: {}, resolutions: {}, reply: '', forkConfirm: {}, assumptionDate: '', requestDirty: false });
export const emptyLibrary = (): ProjectLibrary => ({ version: 1, activeId: null, projects: [] });

export function readWorkspace(value: unknown): Workspace {
  if (!value || typeof value !== 'object') return emptyWorkspace();
  const data = value as Partial<Workspace>;
  const record = (v: unknown): Record<string, string> => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x === 'string')) : {};
  const workspace: Workspace = {
    text: typeof data.text === 'string' ? data.text : '',
    items: Array.isArray(data.items) ? data.items : [],
    aiItems: Array.isArray(data.aiItems) ? data.aiItems : [],
    brief: typeof data.brief === 'string' ? data.brief : '',
    changes: Array.isArray(data.changes) ? data.changes : [],
    questionOverrides: record(data.questionOverrides), resolutions: record(data.resolutions),
    reply: typeof data.reply === 'string' ? data.reply : '', forkConfirm: record(data.forkConfirm),
    assumptionDate: typeof data.assumptionDate === 'string' ? data.assumptionDate : '',
    requestDirty: data.requestDirty === true,
  };
  const unique = uniqueItems(workspace.items);
  if (unique.length !== workspace.items.length) {
    workspace.items = unique;
    workspace.brief = briefText(itemsForBrief(unique, detectConflicts(workspace.text, unique), workspace.resolutions), workspace.questionOverrides);
  }
  return workspace;
}
export function readLibrary(value: unknown): ProjectLibrary | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Partial<ProjectLibrary>;
  if (data.version !== 1 || !Array.isArray(data.projects)) return null;
  const projects = data.projects.filter(p => p && typeof p.id === 'string' && typeof p.name === 'string')
    .map(p => ({ ...p, workspace: readWorkspace(p.workspace) }));
  return { version: 1, projects, activeId: projects.some(p => p.id === data.activeId) ? data.activeId! : null };
}
export function hasWorkspaceContent(workspace: Workspace) {
  return Boolean(workspace.text.trim() || workspace.items.length || workspace.brief.trim() || workspace.reply.trim());
}
export function makeProject(name: string, workspace: Workspace = emptyWorkspace()): SavedProject {
  const now = new Date().toISOString();
  return { id: globalThis.crypto?.randomUUID?.() ?? `project-${Date.now()}-${Math.random().toString(36).slice(2)}`, name: name.trim().slice(0, 80) || 'Untitled project', createdAt: now, updatedAt: now, workspace };
}
export function saveWorkspace(library: ProjectLibrary, workspace: Workspace): ProjectLibrary {
  if (!library.activeId) {
    if (!hasWorkspaceContent(workspace)) return library;
    const project = makeProject('Untitled project', workspace);
    return { ...library, activeId: project.id, projects: [...library.projects, project] };
  }
  const current = library.projects.find(p => p.id === library.activeId);
  if (!current || JSON.stringify(current.workspace) === JSON.stringify(workspace)) return library;
  return { ...library, projects: library.projects.map(p => p.id === current.id ? { ...p, workspace, updatedAt: new Date().toISOString() } : p) };
}

// Built-in project demonstrations. The same rule-based analyzer as normal requests is used.
export const sampleProjects: ReadonlyArray<{name:string;text:string}>=[
  {name:'Website by Friday',text:'Build a modern website for my bakery quickly. Need a menu page and contact form. Maybe online ordering later. We will provide the menu text. Could you finish by Friday?'},
  {name:'Bakery',text:'I run a bakery and need a website where customers can see our menu and order custom cakes. Budget is ₹40,000 and I want it live before 15 February.'},
  {name:'Vague',text:'Hi, I need a website for my business. Something modern. How much will it cost?'},
  {name:'Two clients in one',text:'My brother needs a website for his photography and I need a website for my tuition classes. Can you make both websites for a budget of ₹25,000?'},
  {name:'Hotel fix',text:"Our hotel website is very slow and the booking button doesn't work on phones. Please fix it, don't redesign."},
  {name:'Salon booking',text:'I want a salon booking website. Budget is 15k, or maybe 20k if it includes reminders.'},
];

export function buildSampleLibrary():ProjectLibrary{
  const projects=sampleProjects.map(sample=>{
    const items=analyse(sample.text);
    const resolutions:ConflictResolutions={};
    const workspace:Workspace={...emptyWorkspace(),text:sample.text,items,brief:briefText(itemsForBrief(items,detectConflicts(sample.text,items),resolutions),{})};
    return makeProject(sample.name,workspace);
  });
  return {version:1,activeId:projects[0]?.id??null,projects};
}
