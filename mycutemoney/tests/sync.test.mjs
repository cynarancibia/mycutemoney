import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {webcrypto} from 'node:crypto';
const read=file=>fs.readFileSync(new URL('../assets/js/'+file,import.meta.url),'utf8');
test('cloud integration preserves isolation, CAS conflicts, and offline data',async()=>{
 const ctx=vm.createContext({assert,console,URL,Blob,crypto:webcrypto});
 vm.runInContext(`
 const elements=new Map(),events={},timers=new Map(),memory=new Map();let timerId=0;
 function el(id){if(!elements.has(id))elements.set(id,{id,value:'',hidden:false,textContent:'',options:[],children:[],append(...xs){this.children.push(...xs)},replaceChildren(...xs){this.children=xs;this.options=xs.filter(x=>x.isOption)},add(x){this.options.push(x)},reset(){},contains(){return false},close(){this.open=false},click(){this.onclick?.()},reportValidity(){return true}});return elements.get(id)}
 const $=el;const document={getElementById:el,createElement:tag=>({...el('generated-'+Math.random()),tag}),addEventListener:(n,f)=>(events[n]??=[]).push(f),dispatchEvent:e=>(events[e.type]||[]).forEach(f=>f())};
 const window={addEventListener:(n,f)=>events['window-'+n]=[f]};
 const localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v))};
 globalThis.localStorage=localStorage;globalThis.document=document;
 function Event(type){this.type=type}function Option(name,value){this.textContent=name;this.value=value;this.isOption=true}
 function setTimeout(fn){timers.set(++timerId,fn);return timerId}function clearTimeout(id){timers.delete(id)}
 const location={origin:'http://test',pathname:'/'};const confirm=()=>true,alert=()=>{},prompt=()=>null;
 function reset(){}function wishReset(){}function cats(){}function render(){}function wishRender(){}function stop(){}
 const money=n=>String(n);let authHook,remote=null,writeCalls=0,networkError=false;
 const backend={auth:{onAuthStateChange:f=>authHook=f,getSession:async()=>({data:{session:null}})},
 from(){return{select(){return this},eq(){return this},async maybeSingle(){return networkError?{error:Error('offline')}:{data:remote}},async single(){return{data:remote}}}},
 async rpc(name,args){writeCalls++;if(args.p_expected!==(remote?.version||0))return{error:Error('sync conflict')};remote={version:(remote?.version||0)+1,payload:JSON.parse(JSON.stringify(args.p_payload))};return{data:remote.version}}};
 globalThis.supabase={createClient:()=>backend};
 async function drain(){while(timers.size){const [id,fn]=timers.entries().next().value;timers.delete(id);await fn()}await Promise.resolve()}
 `,ctx);
 vm.runInContext(read('domain.mjs').replace(/export \{[^}]+\};/g,'')+'\nconst MCM={clone,empty,validate,date,norm,fingerprint,duplicates,parseAlert};',ctx);
 vm.runInContext(read('store.mjs').replace(/^import .*;\r?\n/gm,'').replace(/export /g,''),ctx);
 vm.runInContext('const MCMStore=store;let db=store.load();function setDB(next){db=next}function persist(){try{store.save(db);return true}catch{return false}}',ctx);
 vm.runInContext(read('cloud.mjs').replace(/^import .*;\r?\n/gm,''),ctx);
 await vm.runInContext(`(async()=>{
 await Promise.resolve();await drain();
 db.entries.push({id:'guest',type:'expense',date:'2026-12-09',name:'Guest',amount:100,category:''});persist();
 authHook('SIGNED_IN',{user:{id:'a',email:'a@example.invalid'}});await drain();
 assert.equal(db.entries.length,0);assert.equal(store.key,'mcm-v15:user:a');assert.equal(JSON.parse(localStorage.getItem('mcm-v15:guest')).entries[0].id,'guest');
 db.entries.push({id:'a-entry',type:'income',date:'2026-12-09',name:'Ingreso',amount:300,category:''});persist();await $('sync').onclick();assert.equal(remote.payload.entries[0].id,'a-entry');
 remote={version:remote.version+1,payload:MCM.empty()};db.entries[0].amount=400;persist();const before=writeCalls;await $('sync').onclick();assert.equal(writeCalls,before);assert.equal(db.entries[0].amount,400);assert.ok($('cloud-status').textContent.includes('Conflicto'));
 authHook('SIGNED_OUT',null);await drain();assert.equal(store.key,'mcm-v15:guest');assert.equal(db.entries[0].id,'guest');
 remote=null;authHook('SIGNED_IN',{user:{id:'b',email:'b@example.invalid'}});await drain();assert.equal(db.entries.length,0);assert.equal(store.key,'mcm-v15:user:b');
 networkError=true;db.entries.push({id:'offline',type:'expense',date:'2026-12-09',name:'Offline',amount:1,category:''});persist();await $('sync').onclick();assert.equal(JSON.parse(localStorage.getItem(store.key)).entries[0].id,'offline');
 })()`,ctx);
});
