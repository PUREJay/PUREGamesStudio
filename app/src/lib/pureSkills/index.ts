import pack from './pack.json';

export type SkillId = keyof typeof pack.skills;
export const skillIds = Object.keys(pack.skills) as SkillId[];
export const skillPack = pack;
export const skillFiles = (id: SkillId): Record<string, string> => pack.skills[id];
export const isRobloxTask = (text: string) => /\b(roblox|luau|rbxlx?|roblox-[\w-]+|serverscriptservice|replicatedstorage|remoteevent|datastoreservice)\b/i.test(text);

// PURE's deterministic first pass over the upstream Router's Roblox routes.
// Keep the full references available to workers without sending every file to the model.
const routes: [SkillId, RegExp][] = [
  ['roblox-automated-testing', /\b(tests?|testing|playtests?|playtesting|regressions?|qa|assertions?|verify|validation|audit)\b/i],
  ['roblox-characters', /\b(animat\w*|rigs?|r6|r15|humanoid|respawn\w*|characters?|tools?|motor6d|walk cycle|emotes?)\b/i],
  ['game-visuals', /\b(vfx|fx|particles?|particleemitter|spark\w*|glow|lighting|visual effects?|trails?|smoke|beams?)\b/i],
  ['camera-systems', /\b(cameras?|fov|field of view|first.person|third.person|zoom|overhead view)\b/i],
  ['game-feel', /\b(game feel|juice|feel\w*|impact|hit ?stop|hit feedback|feedback|screenshake|shake|knockback|punchier|snappier|satisfying)\b/i],
  ['performance-optimization', /\b(fps|performance|optimi[sz]\w*|latency|lag\w*|stutter\w*|profil\w*|frame ?time|memory|frame rate|framerate)\b/i],
  ['roblox-datastores', /\b(data ?stores?\w*|saves?|saving|persist\w*|load data|session lock\w*|leaderboards?)\b/i],
  ['roblox-networking', /\b(remotes?|remoteevent\w*|remotefunction\w*|network\w*|server.side|server authority|replicat\w*|multiplayer|client.server|rate limit\w*|anti.cheat|exploit\w*)\b/i],
  ['roblox-simulator-economy', /\b(econom\w*|income|cash|coins?|rewards?|rebirth\w*|simulator|tycoon|prices?|pricing|upgrades?|earnings?|money|pacing|multipliers?|purchases?|egg odds|gacha)\b/i],
  ['roblox-ui', /\b(ui|ux|gui|hud|menus?|screen(gui)?|playergui|buttons?|mobile|phones?|touch|hotbar|udim2|interface|layout|safe areas?|inventory|textbutton)\b/i],
  ['roblox-physics', /\b(physics|collisi\w*|collide\w*|raycast\w*|shapecast\w*|assembl\w*|constraints?|velocity|gravity|welds?|network ownership)\b/i],
  ['roblox-luau', /\b(luau|scripts?|localscripts?|modulescripts?|typing|refactor\w*|modules?)\b/i],
];
const loopPattern = /\b(game[- ]loop|(?:make|build|develop|create) (?:me )?(?:a |an |the )?(?:\w+ ){0,5}game|(?:iterate|improve|polish) (?:for |up to )?\d+ (?:times|passes|rounds)|autonomously (?:iterate|improve)|repeated playtests?)\b/i;
export function routeSkills(task: string): SkillId[] {
  if (!task.trim()) return [];
  const chosen = new Set<SkillId>(['router','roblox-studio-workflow']);
  const loop = loopPattern.test(task) && !/\b(render|frame|update|programming|code|fix|debug) (?:the |a )?game loop\b/i.test(task);
  if (loop) {
    chosen.add('game-loop');
    chosen.add('roblox-automated-testing');
  }
  for (const id of skillIds) if (task.toLowerCase().includes(id)) chosen.add(id);
  for (const [id, pattern] of routes) if (pattern.test(task)) chosen.add(id);
  if (chosen.size === 2) chosen.add('roblox-luau');
  return [...chosen];
}

function section(source: string, heading: string, limit: number): string {
  const body = source.split(/^## /m).find(part => part.startsWith(heading + '\n'));
  if (!body) throw Error('Missing bundled section: ' + heading);
  const text = body.slice(heading.length).trim();
  if (text.length <= limit) return text;
  const prefix = text.slice(0, limit);
  const end = Math.max(prefix.lastIndexOf('. '), prefix.lastIndexOf('.\n'));
  return end >= 0 ? prefix.slice(0,end + 1) : prefix.trimEnd() + '…';
}

function excerpt(id: SkillId, task: string): string {
  const files = skillFiles(id);
  switch (id) {
    case 'router': return section(files['SKILL.md'], "Use what's available", 290) +
      '\nKeep the existing engine and version. Preserve unrelated behavior.';
    case 'roblox-studio-workflow': return section(files['references/studio-verification.md'], 'Evidence record', 500);
    case 'roblox-datastores':
      return section(files['SKILL.md'], 'Workflow', 340) +
        '\nUse a disposable mock store. Never enable live API access, change security settings or use production data.';
    case 'roblox-characters':
      if (/animat|rig|walk cycle|emote/i.test(task))
        return section(files['references/lifecycle-and-animation.md'], 'Animation checks', 950);
      break;
    case 'game-visuals': return section(files['references/renderers.md'], 'Roblox Studio', 850);
    case 'game-loop': return section(files['references/playtesting.md'], 'Build a repeatable route', 350) +
      '\nFor each pass record baseline, change, real inputs, result and keep/discard. Honor the requested cap, default to three passes. Stop if blocked. Retain the last verified copy. Never claim simulated checks prove live play.';
    case 'camera-systems': return 'Use the local CurrentCamera. Respect the existing controller, restore CameraType and CameraSubject on exit, and check respawn and touch input.\n' +
      section(files['SKILL.md'], 'Core workflow', 217);
    case 'performance-optimization':
      return 'Measure the same route before and after a single change. Record device, frame times and remaining bottleneck.\n' +
        files['SKILL.md'].split('\n\n').find(block => block.startsWith('**Roblox:**'));
  }
  return section(files['SKILL.md'], 'Workflow', 950);
}

export function skillGuidance(task: string): string {
  const ids = routeSkills(task);
  if (!ids.length) return '';
  // A complex task may select more than fit in a single CLI argument.
  const selected = ids.slice(0, 7);
  return '\nPURE Roblox skills: ' + ids.join(', ') +
    '\nUse the following excerpts only within the requested scope. PURE and project rules take precedence.\n' +
    selected.map(id => '[' + id + ']\n' + excerpt(id, task)).join('\n');
}
