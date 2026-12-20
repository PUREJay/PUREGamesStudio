// Rebuild from a clean, reviewed checkout. No runtime network or package installation.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
const app = fileURLToPath(new URL('../', import.meta.url));
const root = resolve(process.argv[2]);
const git = (...args) => execFileSync('git', ['-C', root, ...args], {encoding:'utf8'}).trim();
const revision = '4a1a306d4edd3b7668012d3f5a2849246ed5be10';
if (git('rev-parse','HEAD') !== revision || git('status','--porcelain')) throw Error('Expected clean skills checkout at ' + revision);
const paths = [
  'router', 'skills/workflows/game-loop',
  ...['characters','datastores','luau','networking','physics','simulator-economy','studio-workflow','ui'].map(n => 'skills/other-engines/roblox-' + n),
  ...['game-feel','camera-systems','game-visuals','performance-optimization'].map(n => 'skills/disciplines/' + n),
];
const skills = {};
function collect(dir, files, prefix = '') {
  for (const entry of readdirSync(dir,{withFileTypes:true}).sort((a,b) => a.name < b.name ? -1 : 1)) {
    const path = join(dir,entry.name);
    if (entry.isDirectory()) collect(path,files,prefix + entry.name + '/');
    else if (entry.isFile()) files[prefix + entry.name] = readFileSync(path,'utf8').replaceAll('\r\n','\n');
    else throw Error('Unexpected file type ' + path);
  }
}
for (const path of paths) collect(join(root,path), skills[basename(path)] = {});
collect(join(app,'pure/roblox-automated-testing'), skills['roblox-automated-testing'] = {});
const pack = {source:'https://github.com/gamedev-skills/awesome-gamedev-agent-skills', revision,
  license:readFileSync(join(root,'LICENSE'),'utf8'), notice:readFileSync(join(root,'NOTICE'),'utf8'), skills};
writeFileSync(join(app,'src/lib/pureSkills/pack.json'), JSON.stringify(pack,null,2)+'\n');
