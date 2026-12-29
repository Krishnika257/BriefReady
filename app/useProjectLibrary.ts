'use client';

import { useEffect, useRef, useState } from 'react';
import { emptyLibrary, emptyWorkspace, hasWorkspaceContent, libraryKey, makeProject, readLibrary, readWorkspace, saveWorkspace } from '../lib/projects';
import type { ProjectLibrary, Workspace } from '../lib/projects';
import { uniqueItems } from '../lib/deduplicate';
import { seedProjects } from '../lib/seeds'; // Import the seedProjects function from the seed module

export function useProjectLibrary(workspace: Workspace, restore: (workspace: Workspace) => void) {
  const [library, setLibrary] = useState<ProjectLibrary>(emptyLibrary);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState('');
  const restoreRef = useRef(restore);
  const blocked = useRef(false);
  restoreRef.current = restore;

  useEffect(() => {
    try {
      const stored = localStorage.getItem(libraryKey);
      let initial = emptyLibrary();
      if (stored) {
        const parsed = readLibrary(JSON.parse(stored));
        if (!parsed) throw new Error('Invalid saved library');
        initial = parsed;
      } else {
        const legacy = localStorage.getItem('briefready');
        if (legacy) {
          const previous = readWorkspace(JSON.parse(legacy));
          if (hasWorkspaceContent(previous)) {
            const project = makeProject('Imported workspace', previous);
            initial = { version: 1, activeId: project.id, projects: [project] };
          }
        }
      }
            if (!initial.projects.length) initial = seedProjects(initial);
      setLibrary(initial);
      const active = initial.projects.find(p => p.id === initial.activeId);
      if (active) restoreRef.current({ ...active.workspace, items: uniqueItems(active.workspace.items) });
    } catch {
      blocked.current = true;
      setStorageError('Saved projects could not be read. Existing browser data has been preserved. Changes will not be saved in this session.');
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) setLibrary(current => saveWorkspace(current, workspace));
  }, [ready, workspace]);

  useEffect(() => {
    if (!ready || blocked.current) return;
    try {
      localStorage.setItem(libraryKey, JSON.stringify(library));
      setStorageError('');
    } catch {
      setStorageError('Browser storage is unavailable or full. Changes may be lost on refresh.');
    }
  }, [ready, library]);

  function openProject(id: string) {
    if (id === library.activeId) return;
    const saved = saveWorkspace(library, workspace);
    const target = saved.projects.find(p => p.id === id);
    if (!target) return;
    setLibrary({ ...saved, activeId: id });
    restoreRef.current({ ...target.workspace, items: uniqueItems(target.workspace.items) });
  }
  function newProject(name: string) {
    const saved = saveWorkspace(library, workspace);
    const project = makeProject(name);
    setLibrary({ ...saved, activeId: project.id, projects: [...saved.projects, project] });
    restoreRef.current(project.workspace);
  }
  function renameProject(id: string, name: string) {
    const clean = name.trim().slice(0, 80);
    if (!clean) return;
    setLibrary(current => ({ ...current, projects: current.projects.map(p => p.id === id ? { ...p, name: clean, updatedAt: new Date().toISOString() } : p) }));
  }
  function deleteProject(id: string) {
    const saved = saveWorkspace(library, workspace);
    const projects = saved.projects.filter(p => p.id !== id);
    const activeId = saved.activeId === id ? projects[projects.length - 1]?.id ?? null : saved.activeId;
    setLibrary({ ...saved, projects, activeId });
    if (saved.activeId === id) restoreRef.current(projects.find(p => p.id === activeId)?.workspace ?? emptyWorkspace());
  }
  return { library, ready, storageError, openProject, newProject, renameProject, deleteProject };
}
