import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
for(const name of fs.readdirSync(path.join(root,'assets/js')).filter(n=>/\.(mjs|js)$/.test(n))){execFileSync(process.execPath,['--check',path.join(root,'assets/js',name)],{stdio:'pipe'});}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const m of html.matchAll(/(?:src|href)="((?:assets\/|manifest)[^"]+)"/g))if(!fs.existsSync(path.join(root,m[1])))throw Error('Missing asset: '+m[1]);
console.log('PASS: JavaScript syntax and local HTML assets.');
