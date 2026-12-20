import { mkdtempSync, readdirSync, readFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { hasRobloxPlace, prepareSkillRun } from './pureSkills';

let root: string;
beforeEach(() => { root = mkdtempSync(join(tmpdir(),'pure-route-')); });
afterEach(() => rmSync(root,{force:true,recursive:true}));
describe('PURE run context', () => {
  it.each(['.pure-roblox','level.RBXL','place/test.rbxlx'])('recognizes %s', file => {
    expect(hasRobloxPlace(root)).toBe(false);
    mkdirSync(join(root,'place'));
    writeFileSync(join(root,file),'');
    expect(hasRobloxPlace(root)).toBe(true);
  });
  it('keeps references scoped to selected skills and preserves earlier snapshots', () => {
    const run = () => JSON.parse(readFileSync(join(root,'pure-skills.json'),'utf8'));
    const guide = prepareSkillRun('Test particles',root);
    const first = run();
    expect(guide).toContain('ParticleEmitter');
    expect(readdirSync(first.root)).not.toContain('roblox-datastores');
    const helper = join(first.root,'roblox-automated-testing','scripts','checks.luau');
    const content = readFileSync(helper,'utf8');
    prepareSkillRun('save data',root);
    expect(run().root).not.toBe(first.root);
    expect(readFileSync(helper,'utf8')).toBe(content);
  });
});
