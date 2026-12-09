import test from 'node:test';
import assert from 'node:assert/strict';
import {buildMonthIndex,filterHistory,pageSlice} from '../assets/js/ledger.mjs';
const rows=[
 {id:'1',date:'2026-12-01',name:'Sueldo',amount:100000,type:'income',category:'Trabajo',accountId:'bank'},
 {id:'2',date:'2026-12-02',name:'Café',amount:5000,type:'expense',category:'Comida',accountId:'bank'},
 {id:'3',date:'2026-12-03',name:'Pan',amount:2000,type:'expense',category:'',accountId:'cash',sku:'ABC'},
 {id:'4',date:'2026-11-03',name:'Anterior',amount:3000,type:'expense',category:''}
];
test('one monthly index separates totals and counts pending from all months',()=>{const x=buildMonthIndex(rows,'2026-12');assert.equal(x.income,100000);assert.equal(x.expense,7000);assert.equal(x.pending,2);assert.equal(x.rows.length,3);assert.equal(x.groups.get(JSON.stringify(['expense','Comida'])).total,5000);assert.equal(x.rows[0].id,'3');});
test('history filtering composes text, account, category and type',()=>{
 const x=buildMonthIndex(rows,'2026-12');assert.equal(filterHistory(x.rows,{query:'CAFE',account:'bank',type:'expense',category:'Comida'}).length,1);assert.equal(filterHistory(x.rows,{query:'abc'})[0].name,'Pan');assert.equal(filterHistory(x.rows,{account:'cash',type:'income'}).length,0);
});
test('pagination keeps a bounded result and clamps stale page requests',()=>{const x=Array.from({length:102},(_,i)=>i);assert.equal(pageSlice(x,1).items.length,25);assert.deepEqual(pageSlice(x,99).items,[100,101]);assert.equal(pageSlice([],4).page,1);assert.deepEqual(pageSlice(x,-5).items.slice(0,2),[0,1]);});
test('large ledgers keep history and pending editors bounded',()=>{
 const fixture=Array.from({length:20000},(_,i)=>({id:String(i),date:'2026-12-09',type:i%2?'expense':'income',category:i%3?'Comida':'',name:'Registro '+i,amount:1000}));
 const start=performance.now(),index=buildMonthIndex(fixture,'2026-12');
 assert.equal(index.income,10000000);assert.equal(index.expense,10000000);assert.equal(index.pending,6667);assert.equal(pageSlice(index.rows,1).items.length,25);assert.equal(pageSlice(fixture.filter(e=>!e.category),1,10).items.length,10);
 console.log('20,000 records indexed in '+(performance.now()-start).toFixed(2)+' ms (local measurement, not a device guarantee)');
});
