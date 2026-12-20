import { useState } from 'react';
import { routeSkills, skillFiles, skillIds, skillPack, type SkillId } from '../../lib/pureSkills';

export default function PureSkillsPanel() {
  const [task,setTask] = useState('');
  const [id,setId] = useState<SkillId>('router');
  const [file,setFile] = useState('SKILL.md');
  const files = skillFiles(id);
  const selected = routeSkills(task);
  return (
    <details className="rounded-md border border-border bg-panel-2 p-3 text-xs text-fg">
      <summary className="cursor-pointer font-semibold">PURE Roblox · {skillIds.length} bundled skills</summary>
      <div className="mt-3 grid min-w-0 gap-3">
        <p>Preview Roblox routing locally. No agents run and no files change.</p>
        <input className="rounded border border-border bg-bg-alt p-2" value={task}
          aria-label="Preview Roblox task" placeholder="Try: Fix the landing animation and add dust particles"
          onChange={e => setTask(e.target.value)} />
        <div aria-live="polite" className="flex flex-wrap gap-1">
          {(selected.length ? selected : skillIds).map(name =>
            <button key={name} type="button" aria-pressed={name === id}
              className="rounded border border-border px-2 py-1 hover:border-accent aria-pressed:text-accent"
              onClick={() => { setId(name); setFile('SKILL.md'); }}>{name}</button>)}
        </div>
        <label>Reading {id} <select className="max-w-full bg-bg-alt p-1" value={file}
          onChange={e => setFile(e.target.value)}>
          {Object.keys(files).map(name => <option key={name}>{name}</option>)}
        </select></label>
        <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded bg-bg-alt p-3">{files[file]}</pre>
        <details>
          <summary className="cursor-pointer">Source and licenses</summary>
          <p>PURE testing skill · MIT. Upstream skills · {skillPack.source} @ {skillPack.revision.slice(0,8)}</p>
          <pre className="max-h-40 overflow-auto whitespace-pre-wrap">{skillPack.notice + '\n' + skillPack.license}</pre>
        </details>
      </div>
    </details>
  );
}
