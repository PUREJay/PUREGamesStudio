import { describe, it, expect } from 'vitest';
import { robloxSetup, studioRequest } from './pureRoblox';
import { selectGameExperts, DEFAULT_GAME_EXPERT_SETTINGS } from './gameExperts';
import { projectSettingsFromMetadata, gameFeatureDefaultsForEngine, projectEngineLabel } from './projectSettings';

describe('PURE Roblox', () => {
  it('uses Studio launchers without downloaded packages', () => {
    expect(robloxSetup('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toMatchObject({
      transport: 'stdio', serverCommand: 'cmd.exe', serverArgs: ['/c', '%LOCALAPPDATA%\\Roblox\\mcp.bat'],
    });
    expect(robloxSetup('MacIntel')?.serverCommand).toBe('/Applications/RobloxStudio.app/Contents/MacOS/StudioMCP');
    expect(robloxSetup('Linux')).toBeNull();
  });
  it('retains Roblox after reloading a project', () => {
    const gameFeatures = gameFeatureDefaultsForEngine('roblox');
    const saved = projectSettingsFromMetadata({projectSettings: {engine: 'roblox', gameFeatures}});
    expect(projectEngineLabel(saved.engine)).toBe('Roblox Studio');
    expect(saved.gameFeatures).toMatchObject({isGameProject:true, gameExperts:true, gameExpertEngine:'roblox'});
  });
  it('automatically selects the Luau specialist', () => {
    const experts = selectGameExperts('Roblox Luau RemoteEvent', {...DEFAULT_GAME_EXPERT_SETTINGS, enabled:true});
    expect(experts[0]?.id).toBe('roblox-specialist');
  });
  it('applies the profile only to marked or explicit requests', () => {
    expect(studioRequest('test movement', true)).toContain('No Rojo');
    expect(studioRequest('test Roblox movement', false)).toContain('Never publish');
    expect(studioRequest('test Godot movement', false)).toBe('test Godot movement');
    expect(studioRequest('', true)).toBe('');
  });
});
