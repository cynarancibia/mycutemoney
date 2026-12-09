import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('all page destinations exist and IDs are unique',()=>{
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
 for(const route of ['resumen','movimientos','listas','metas','importar','cuentas','alertas','espacio'])assert.ok(ids.includes('view-'+route));
 assert.match(html,/lang="es"/);assert.match(html,/aria-label="Abrir menú de navegación"/);assert.match(html,/class="skip-link"/);
});
test('new version uses native modules and preserves the existing financial storage namespace',()=>{
 assert.match(html,/type="module"/);const store=fs.readFileSync(new URL('../assets/js/store.mjs',import.meta.url),'utf8');assert.match(store,/mcm-v15:guest/);assert.match(store,/finanzas-v1/);
 assert.ok(!html.includes('assets/js/app.js'));assert.ok(!html.includes('assets/js/v15.js'));
});
test('primary and body text palette meet 4.5:1 contrast',()=>{
 const linear=n=>{const v=n/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
 const luminance=h=>{const n=h.replace('#','');return [0,2,4].map(i=>parseInt(n.slice(i,i+2),16)).map(linear).reduce((s,n,i)=>s+n*[.2126,.7152,.0722][i],0)};
 for(const [fg,bg] of [['#ffffff','#8b3c69'],['#423348','#ffffff'],['#6c5b70','#faf7fb'],['#315e42','#e5f1e8']]){const a=luminance(fg),b=luminance(bg);assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,fg+' on '+bg);}
});
