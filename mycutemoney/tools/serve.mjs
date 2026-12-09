import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.html':'text/html'};
http.createServer(async(req,res)=>{try{const p=path.resolve(root,'.'+(decodeURIComponent(new URL(req.url,'http://localhost').pathname)==='/'?'/index.html':decodeURIComponent(new URL(req.url,'http://localhost').pathname)));if(!p.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',mime[path.extname(p)]||'text/plain');res.setHeader('Cache-Control','no-store');res.end(await fs.readFile(p));}catch{res.statusCode=404;res.end('Not found')}}).listen(8780,'127.0.0.1',()=>console.log('MyCuteMoney: http://127.0.0.1:8780'));
