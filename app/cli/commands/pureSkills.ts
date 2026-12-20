import { existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { routeSkills, skillFiles, skillGuidance, skillIds, skillPack, type SkillId } from '../../src/lib/pureSkills';

export function hasRobloxPlace(cwd: string): boolean {
  if (existsSync(join(cwd, '.pure-roblox'))) return true;
  for (const path of [cwd, join(cwd,'place')]) {
    try {
      if (readdirSync(path,{withFileTypes:true}).some(file => file.isFile() && /\.rbxlx?$/i.test(file.name))) return true;
    } catch (error) {
      if (!['ENOENT','ENOTDIR'].includes((error as NodeJS.ErrnoException).code ?? '')) throw error;
    }
  }
  return false;
}

function extract(root: string, ids: SkillId[]) {
  for (const id of ids) {
    for (const [file, content] of Object.entries(skillFiles(id))) {
      const target = join(root,id,file);
      mkdirSync(dirname(target),{recursive:true});
      writeFileSync(target,content,{flag:'wx'});
    }
  }
  writeFileSync(join(root,'LICENSE'),skillPack.license,{flag:'wx'});
  writeFileSync(join(root,'NOTICE'),skillPack.notice,{flag:'wx'});
}

// Only extract inside a fresh folder. Never overwrite another run's evidence or project skills.
export function prepareSkillRun(task: string, runDir: string): string {
  const ids = routeSkills(task);
  const root = mkdtempSync(join(runDir,'pure-skills-'));
  extract(root,ids);
  writeFileSync(join(runDir,'pure-skills.json'), JSON.stringify({
    revision: skillPack.revision, source: skillPack.source, root, selected: ids,
  },null,2)+'\n');
  return skillGuidance(task) + '\nSelected packages: ' + JSON.stringify(root) +
    '\nRead <skill>/SKILL.md and its relevant references there as needed. Only use bundled skills. Do not install missing tools or launch scripts automatically.';
}

export function inspectSkills(task: string | undefined, destination?: string): number {
  const selected = task ? routeSkills(task) : skillIds;
  if (destination) {
    const root = resolve(destination);
    mkdirSync(root);
    extract(root,selected);
  }
  process.stdout.write(JSON.stringify({revision:skillPack.revision,selected,destination},null,2)+'\n');
  return 0;
}
