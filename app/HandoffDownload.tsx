'use client';

import { useState } from 'react';
import { downloadHandoff } from './downloadHandoff';

export default function HandoffDownload({ name, markdown, unresolvedLabels }: { name: string; markdown: string; unresolvedLabels: string[] }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function download() {
    if (busy || !markdown.trim()) return;
    setBusy(true); setMessage('');
    const content = markdown + (unresolvedLabels.length ? `\n\n## Conflicts to resolve\n${unresolvedLabels.map(label => `- ${label}`).join('\n')}` : '');
    try {
      await downloadHandoff(name, content);
      setMessage('PDF prepared for download.');
    } catch {
      setMessage('The PDF could not be created. Try again or copy the brief instead.');
    } finally { setBusy(false); }
  }
  return <div className="handoff-download">
    <button type="button" disabled={busy || !markdown.trim()} onClick={download}>{busy ? 'Preparing PDF…' : 'Download project PDF'}</button>
    <p>{unresolvedLabels.length ? 'The PDF will list unresolved conflicts for discussion.' : 'Includes the current brief and open questions.'}</p>
    {message && <span role="status">{message}</span>}
  </div>;
}
