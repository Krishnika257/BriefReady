'use client';

import { useState } from 'react';
import type { ProjectLibrary as Library } from '../lib/projects';

export default function ProjectLibrary({ library, ready, storageError, onOpen, onNew, onRename, onDelete }: {
  library: Library; ready: boolean; storageError: string;
  onOpen: (id: string) => void; onNew: (name: string) => void;
  onRename: (id: string, name: string) => void; onDelete: (id: string) => void;
}) {
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  return <section id="project-library" className="project-library" aria-labelledby="library-heading">
    <div className="library-heading"><div><span className="section-kicker">YOUR WORKSPACE</span><h2 id="library-heading">Saved projects</h2></div><span>{library.projects.length} project{library.projects.length === 1 ? '' : 's'}</span></div>
    <p>Projects are saved automatically in this browser. Open a project to continue working on it.</p>
    {storageError && <p role="alert" className="library-error">{storageError}</p>}
    <form className="library-create" onSubmit={e => { e.preventDefault(); if (name.trim()) { onNew(name); setName(''); } }}>
      <label htmlFor="project-name">New project name</label>
      <input id="project-name" value={name} maxLength={80} onChange={e => setName(e.target.value)} placeholder="e.g. Bakery website" />
      <button disabled={!ready || !name.trim()}>Create project</button>
    </form>
    {ready && !library.projects.length && <p className="library-empty">No saved projects yet. Create one here or start a brief below.</p>}
    <ul className="library-list">{library.projects.map(project => <li key={project.id}>
      {editing === project.id ? <form className="library-rename" onSubmit={e => { e.preventDefault(); if (editName.trim()) { onRename(project.id, editName); setEditing(null); } }}>
        <label htmlFor={`rename-${project.id}`}>Project name</label><input id={`rename-${project.id}`} value={editName} maxLength={80} onChange={e => setEditName(e.target.value)} />
        <button disabled={!editName.trim()}>Save name</button><button type="button" onClick={() => setEditing(null)}>Cancel</button>
      </form> : <>
        <div className="library-project-name"><strong>{project.name}</strong>{project.id === library.activeId && <span>Current</span>}
          <small>Updated {new Date(project.updatedAt).toLocaleDateString()}</small></div>
        {deleting === project.id ? <div className="library-actions"><span>Delete this project?</span><button onClick={() => { onDelete(project.id); setDeleting(null); }}>Confirm delete</button><button onClick={() => setDeleting(null)}>Cancel</button></div>
          : <div className="library-actions"><button onClick={() => onOpen(project.id)}>Open</button><button onClick={() => { setEditing(project.id); setEditName(project.name); }}>Rename</button><button onClick={() => setDeleting(project.id)}>Delete</button></div>}
      </>}
    </li>)}</ul>
  </section>;
}
