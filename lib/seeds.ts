import type { ProjectLibrary } from './projects';
import { buildSampleLibrary } from './projects';

export function seedProjects(library: ProjectLibrary): ProjectLibrary {
  if (library.projects.length) return library;
  return buildSampleLibrary();
}