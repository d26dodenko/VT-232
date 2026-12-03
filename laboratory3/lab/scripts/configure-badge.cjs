const fs=require('node:fs');const {execFileSync}=require('node:child_process');
let repo=process.argv[2];if(!repo){const remote=execFileSync('git',['remote','get-url','origin'],{encoding:'utf8'}).trim();repo=remote.match(/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/)?.[1];}
if(!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo||''))throw new Error('Usage: node lab/scripts/configure-badge.cjs OWNER/REPO');
const base=`https://github.com/${repo}/actions/workflows/ci.yml`;
const file='README.md';const original=fs.readFileSync(file,'utf8');const updated=original.replace(/<!-- CI_BADGE_START -->[\s\S]*?<!-- CI_BADGE_END -->/,`<!-- CI_BADGE_START -->\n[![CI](${base}/badge.svg)](${base})\n<!-- CI_BADGE_END -->`);if(updated===original&&!original.includes(base))throw new Error('Badge placeholder not found');fs.writeFileSync(file,updated);console.log('Badge configured for '+repo);
