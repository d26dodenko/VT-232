const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const reportDir=path.resolve('lab/reports/security');fs.mkdirSync(reportDir,{recursive:true});
function checkAudit(report,label){
  const n=report?.metadata?.vulnerabilities?.critical;
  if(report.error || !Number.isInteger(n) || n<0) throw new Error(`${label}: invalid audit report / audit service unavailable`);
  console.log(`${label}: critical=${n}`);
  if(n>0) throw new Error(`${label}: critical vulnerabilities detected`);
}
let failed=false;
for(const dir of ['frontend','backend','.']){
  const label=dir==='.'?'test-tools':dir;
  try{
    const result=spawnSync(process.platform==='win32'?'npm.cmd':'npm',['audit','--json','--audit-level=critical'],{cwd:dir,encoding:'utf8',shell:process.platform==='win32',maxBuffer:20*1024*1024});
    if(result.error)throw result.error;
    fs.writeFileSync(path.join(reportDir,label+'.json'),result.stdout||'');
    if(result.stderr)console.error(result.stderr);
    checkAudit(JSON.parse(result.stdout),label);
    if(result.status!==0)throw new Error(`${label}: npm audit failed with ${result.status}`);
  }catch(e){console.error(e.message);failed=true;}
}
if(process.env.LAB_DEMO==='critical'){
  try{const fixture=JSON.parse(fs.readFileSync('lab/fixtures/audit-critical.json','utf8'));fs.writeFileSync(path.join(reportDir,'DEMO-synthetic.json'),JSON.stringify(fixture,null,2));checkAudit(fixture,'DEMO synthetic report (not an actual vulnerability)');}catch(e){console.error(e.message);failed=true;}
}
if(failed)process.exitCode=1;
