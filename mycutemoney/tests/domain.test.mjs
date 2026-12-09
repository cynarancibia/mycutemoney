import test from 'node:test';
import assert from 'node:assert/strict';
import {empty,validate,date,duplicates,parseAlert} from '../assets/js/domain.mjs';
import {SnapshotStore} from '../assets/js/store.mjs';

const entry=(extra={})=>({id:'original-id',type:'expense',date:'2026-12-09',name:'Café central',amount:1500,category:'Comida',...extra});
function memory(){const values=new Map();return {values,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}}
test('v14 migration preserves financial records and the original storage key',()=>{
 const legacy={entries:[entry()],lists:{expense:['Comida'],income:[]},products:{'123':{name:'Pan',amount:1000}},wishes:[{id:'wish',name:'Viaje',price:100000,saved:10000}],learned:{'expense|PAN':'Comida'},custom:{preserve:true}};
 const disk=memory(),raw=JSON.stringify(legacy);disk.setItem('finanzas-v1',raw);
 const store=new SnapshotStore(disk),d=store.load();store.save(d);
 assert.equal(d.entries[0].id,'original-id');assert.equal(d.entries[0].amount,1500);assert.equal(d.wishes[0].saved,10000);assert.deepEqual(d.products,legacy.products);assert.deepEqual(d.learned,legacy.learned);assert.deepEqual(d.custom,legacy.custom);
 assert.equal(disk.getItem('finanzas-v1'),raw);assert.equal(disk.getItem('mcm-v15:original-v14'),raw);assert.ok(disk.getItem('mcm-v15:guest'));
});
test('corrupt records are rejected instead of silently discarded',()=>{
 const d=empty();d.entries=[entry({amount:1.5})];assert.throws(()=>validate(d));d.entries=[entry(),entry()];assert.throws(()=>validate(d));
 assert.equal(date('2026-02-30'),false);assert.equal(date('2024-02-29'),true);assert.equal(date('2026-02-29'),false);
});
test('uncategorized transactions remain in the ledger',()=>{const d=empty();d.entries=[entry({category:'Sin categoría'})];assert.equal(validate(d).entries[0].category,'');assert.equal(validate(d).entries.length,1);});
test('duplicate matching normalizes descriptions but respects accounts',()=>{
 const a=entry({accountId:'a'});assert.ok(duplicates(a,{...a,name:'  CAFE   CENTRAL '}));assert.ok(!duplicates(a,{...a,accountId:'b'}));assert.ok(!duplicates(a,{...a,amount:1600}));
 assert.ok(duplicates({...a,source:'future',externalId:'1'},{...a,name:'Changed',source:'future',externalId:'1'}));
});
test('alerts require a real date, unambiguous direction, and CLP amount',()=>{
 assert.equal(parseAlert('Cargo $12.990 el 2026-12-09 en farmacia').amount,12990);
 assert.equal(parseAlert('Abono CLP 20000 el 2026-12-09').type,'income');
 for(const text of ['Cargo y abono $1000 el 2026-12-09','Cargo $1000 el 2026-02-30','Pago sin monto'])assert.throws(()=>parseAlert(text));
});
test('failed persistence leaves the last durable snapshot recoverable',()=>{
 const disk=memory();let notified=0;const store=new SnapshotStore(disk,()=>notified++),d=store.load();store.save(d);const saved=disk.getItem(store.key);const before=notified;
 disk.setItem=()=>{throw Error('QuotaExceededError')};d.entries.push(entry());assert.throws(()=>store.save(d));assert.equal(disk.getItem(store.key),saved);assert.equal(store.lastData.entries.length,0);assert.equal(notified,before);
});
test('a stale tab cannot overwrite another tab',()=>{
 const disk=memory(),a=new SnapshotStore(disk),b=new SnapshotStore(disk),ad=a.load(),bd=b.load();ad.entries.push(entry());a.save(ad);assert.throws(()=>b.save(bd),/otra pestaña/);assert.equal(b.blocked,true);assert.equal(JSON.parse(disk.getItem(a.key)).entries.length,1);
});
test('user storage is separate from guest data and other users',()=>{
 const disk=memory(),s=new SnapshotStore(disk),d=s.load();d.entries.push(entry());s.save(d);s.key='mcm-v15:user:a';assert.equal(s.load().entries.length,0);s.save(empty());s.key='mcm-v15:user:b';assert.equal(s.load().entries.length,0);s.key='mcm-v15:guest';assert.equal(s.load().entries[0].id,'original-id');
});
