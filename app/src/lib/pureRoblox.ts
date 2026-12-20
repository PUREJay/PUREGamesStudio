import { isRobloxTask } from './pureSkills';
import type { GenericProjectMcpSetupResult } from './tauri';

export const ROBLOX_ID = 'roblox-studio';
export const ROBLOX_RULES = [
  'PURE Games Studio: work locally in Roblox Studio and Luau. Follow project design docs. No Rojo.',
  'Before creating a replacement, search existing scripts, models, project history and approved assets. Work in a separate test copy and leave the main place untouched. Confirm its identity before edits. Use one Studio writer. Never publish or upload. Leave release to Jay.',
  'Validate client requests on the server. Keep currency, rewards, purchases and admin checks server authoritative.',
  'Follow each project’s asset policy. Original-only projects must use no shared, marketplace or purchased assets. Otherwise check the shared library first and use licensed UI by asset ID only. Keep raw packs out of Git and library intake.',
  'Check touch and desktop input, respawn, and client/server behavior. Report observed tests separately from untested steps.',
].join('\n');

export function studioRequest(task: string, marked: boolean): string {
  if (!task || (!marked && !isRobloxTask(task))) return task;
  return task + '\n\n' + ROBLOX_RULES +
    '\nSeparate design, Luau implementation, asset review and independent QA as relevant. Require evidence for each acceptance check.';
}

export function robloxSetup(platform: string): GenericProjectMcpSetupResult | null {
  const windows = /windows|^win/i.test(platform);
  if (!windows && !/macintosh|^mac/i.test(platform)) return null;
  return {
    serverId: ROBLOX_ID, label: 'Roblox Studio MCP', transport: 'stdio',
    description: 'Connect to the local Roblox Studio session.',
    serverCommand: windows ? 'cmd.exe' : '/Applications/RobloxStudio.app/Contents/MacOS/StudioMCP',
    serverArgs: windows ? ['/c', '%LOCALAPPDATA%\\Roblox\\mcp.bat'] : [],
    ok: true, changed: true, dryRun: false, configuredFiles: [], changedFiles: [], notes: [], warnings: [],
  };
}
