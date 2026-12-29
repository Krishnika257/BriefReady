'use client';

import type { BriefConflict, ConflictResolutions } from '../lib/conflicts';

export default function ConflictReview({ conflicts, resolutions, onResolve }: {
  conflicts: BriefConflict[];
  resolutions: ConflictResolutions;
  onResolve: (id: string, choiceId: string | undefined) => void;
}) {
  if (!conflicts.length) return null;
  const open = conflicts.filter(c => !c.choices.some(choice => choice.id === resolutions[c.id])).length;
  return <section className="conflict-review" aria-labelledby="conflict-heading">
    <div className="conflict-heading">
      <div><span className="section-kicker">REVIEW BEFORE SHARING</span><h2 id="conflict-heading">Conflicting details</h2></div>
      <span role="status">{open} unresolved</span>
    </div>
    <p>Compare the client’s statements and select the agreed version. Unresolved details are excluded from the generated brief.</p>
    <div className="conflict-groups">{conflicts.map(conflict => <fieldset key={conflict.id}>
      <legend>{conflict.label}</legend>
      <div className="conflict-options">{conflict.choices.map(choice => <label key={choice.id}>
        <input type="radio" name={`conflict-${conflict.id}`} checked={resolutions[conflict.id] === choice.id} onChange={() => onResolve(conflict.id, choice.id)} />
        <span><strong>“{choice.quote}”</strong><small>Source characters {choice.start + 1}–{choice.end}</small></span>
      </label>)}</div>
      {resolutions[conflict.id] && <button type="button" onClick={() => onResolve(conflict.id, undefined)}>Reopen conflict</button>}
    </fieldset>)}</div>
  </section>;
}
