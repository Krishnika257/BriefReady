import type { ChangeLogEntry, Item } from './types';
import type { ConflictResolutions } from './conflicts';
import { detectConflicts, itemsForBrief } from './conflicts';
import { uniqueItems } from './deduplicate';
import { briefText } from './briefTemplate';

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
