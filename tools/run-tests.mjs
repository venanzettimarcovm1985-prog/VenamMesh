import {readdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const directory=new URL('../tests/',import.meta.url);
const files=(await readdir(directory)).filter(f=>/^test-.*\.mjs$/.test(f)).sort();
for(const file of files){
 const result=spawnSync(process.execPath,[fileURLToPath(new URL(file,directory))],{stdio:'inherit'});
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status??1);
}
console.log(`PASS: ${files.length} suite numeriche.`);
