import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {zipSync,unzipSync} from 'fflate';

const {version}=JSON.parse(readFileSync('extension/manifest.json','utf8'));
if(process.env.GITHUB_REF_TYPE==='tag')assert.equal(process.env.GITHUB_REF_NAME,'v'+version);
const files={};
for(const entry of readdirSync('extension').sort()){
  assert.match(entry,/^[a-z0-9-]+\.(css|html|js|json|png)$/);
  files[entry]=readFileSync('extension/'+entry);
}
mkdirSync('build/extension',{recursive:true});
const target='build/wait-knit-'+version+'.zip';
writeFileSync(target,zipSync(files,{mtime:new Date(2020,0,1)}));
const unpacked=unzipSync(readFileSync(target));
assert.deepEqual(Object.keys(unpacked).sort(),Object.keys(files));
for(const name of Object.keys(files)){
  assert.ok(files[name].equals(unpacked[name]),name);
  writeFileSync('build/extension/'+name,unpacked[name]);
}
