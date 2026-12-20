import { describe, it, expect } from 'vitest';
import { routeSkills, skillGuidance, skillFiles, skillIds, skillPack } from './index';

describe('PURE skill selection', () => {
  it('keeps the pinned catalog and supporting files intact', () => {
    expect(skillIds).toHaveLength(15);
    expect(skillPack.license).toContain('Apache License');
    expect(skillPack.notice).toContain('Abhishek Barali');
    for (const name of skillIds) {
      expect(skillFiles(name)['SKILL.md']).toContain('name: ' + name);
      expect(skillGuidance(name)).toContain('[' + name + ']\n');
    }
    expect(skillFiles('roblox-simulator-economy')['scripts/balance.luau']).toBeTruthy();
    expect(skillFiles('game-loop')['scripts/game_loop.py']).toBeTruthy();
    expect(skillFiles('roblox-automated-testing')['scripts/checks.luau']).toBeTruthy();
  });
  it.each([
    ['Fix mobile HUD spacing','roblox-ui'],
    ['Server-side RemoteEvent validation','roblox-networking'],
    ['save progress on leave','roblox-datastores'],
    ['Make collision groups','roblox-physics'],
    ['Add a typed ModuleScript','roblox-luau'],
    ['Balance income and upgrade prices','roblox-simulator-economy'],
    ['Verify controls after respawn','roblox-automated-testing'],
    ['Fix low FPS','performance-optimization'],
    ['Zoom the camera','camera-systems'],
    ['Improve landing impact','game-feel'],
  ])('matches %s', (task,id) => expect(routeSkills(task)).toContain(id));
  it('uses Roblox references for animation and particles', () => {
    const guidance = skillGuidance('Add a landing animation and dust particles');
    expect(guidance).toContain('Animator');
    expect(guidance).toContain('ParticleEmitter:Emit()');
    expect(guidance).not.toContain('roblox-datastores');
  });
  it('uses Studio profiling and mock-only data guidance', () => {
    expect(skillGuidance('low FPS')).toContain('MicroProfiler');
    expect(skillGuidance('save data')).toContain('mock store');
    expect(skillGuidance('save data')).not.toContain('Enable Studio Access');
  });
  it('distinguishes iterative work from a focused fix', () => {
    expect(routeSkills('Build a Roblox tycoon game')).toContain('game-loop');
    expect(routeSkills('Game Loop: refine the jump')).toContain('roblox-automated-testing');
    expect(routeSkills('Fix the game loop timing')).not.toContain('game-loop');
    expect(routeSkills('Move the HUD')).toEqual(['router','roblox-studio-workflow','roblox-ui']);
    expect(routeSkills('')).toEqual([]);
  });
});
