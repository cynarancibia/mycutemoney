
/* MyCuteMoney v15: shared validation and deterministic duplicate detection. */

'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const empty=()=>({entries:[],lists:{expense:[],income:[]},products:{},closed:{},wishes:[],accounts:[],alerts:[],learned:{}});
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
const text=(s,max=500)=>typeof s==='string'&&s.length<=max;
function validate(input){
 if(!plain(input))throw Error('El respaldo debe ser un objeto.');
 const d=clone(input);
 for(const k of ['__proto__','constructor','prototype'])if(Object.hasOwn(d,k))throw Error('Clave no permitida.');
 if(!Array.isArray(d.entries)||!plain(d.lists)||!plain(d.products))throw Error('Formato v14/v15 inválido.');
 for(const t of ['expense','income'])if(!Array.isArray(d.lists[t])||d.lists[t].some(x=>!text(x,120)))throw Error('Listas inválidas.');
 const ids=new Set();
 for(const e of d.entries){
  if(!plain(e)||!text(e.id,150)||!e.id||ids.has(e.id)||!['expense','income'].includes(e.type)||!date(e.date)||!text(e.name)||!e.name.trim()||!Number.isSafeInteger(e.amount)||e.amount<1||!text(e.category??'',120))throw Error('Movimiento inválido o ID repetido.');
  ids.add(e.id);e.category=e.category==='Sin categoría'?'':e.category||'';
  if(e.category&&!d.lists[e.type].includes(e.category))d.lists[e.type].push(e.category);
 }
 d.wishes??=[];d.accounts??=[];d.alerts??=[];d.closed??={};d.learned??={};
 if(!Array.isArray(d.wishes)||!Array.isArray(d.accounts)||!Array.isArray(d.alerts)||!plain(d.closed)||!plain(d.learned))throw Error('Colecciones inválidas.');
 for(const w of d.wishes)if(!plain(w)||!text(w.name)||!Number.isSafeInteger(w.price)||w.price<1||!Number.isSafeInteger(w.saved)||w.saved<0)throw Error('Deseo inválido.');
 const accountIds=new Set();
 for(const a of d.accounts){if(!plain(a)||!text(a.id,150)||!a.id||accountIds.has(a.id)||!text(a.name,120)||!text(a.bank,120)||!/^\d{0,4}$/.test(a.last4)||!Number.isSafeInteger(a.opening)||a.currency!=='CLP')throw Error('Cuenta inválida.');accountIds.add(a.id);}
 for(const a of d.alerts)if(!plain(a)||!text(a.id,150)||!['pending','accepted','dismissed'].includes(a.status)||!plain(a.candidate)||!date(a.candidate.date)||!text(a.candidate.name)||!['expense','income'].includes(a.candidate.type)||!Number.isSafeInteger(a.candidate.amount)||a.candidate.amount<1)throw Error('Alerta inválida.');
 d.schemaVersion=15;return d;
}
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const fingerprint=e=>JSON.stringify([e.accountId||'',e.date,e.type,e.amount,norm(e.name)]);
const duplicates=(a,b)=>(a.externalId&&b.externalId&&a.source===b.source&&a.accountId===b.accountId&&a.externalId===b.externalId)||fingerprint(a)===fingerprint(b);
function parseAlert(raw,accountId=''){
 // Deliberately strict: ambiguous messages require correction by the user.
 const m=raw.match(/(?:CLP\s*|\$\s*)(\d{1,3}(?:\.\d{3})+|\d+)(?![\d.,])/i);
 const dm=raw.match(/\b(\d{4}-\d{2}-\d{2})\b/);
 const debit=/compra|cargo|pago|gasto|retiro/i.test(raw), credit=/abono|recibiste|deposito|depósito/i.test(raw);
 if(!m||!dm||!date(dm[1])||debit===credit)throw Error('Texto ambiguo: usa fecha AAAA-MM-DD, monto CLP entero y cargo o abono; corrige los campos antes de guardar.');
 const amount=Number(m[1].replaceAll('.',''));
 if(!Number.isSafeInteger(amount)||amount<1)throw Error('Monto inválido.');
 return {date:dm[1],type:credit?'income':'expense',amount,name:raw.replace(/\s+/g,' ').trim().slice(0,240),accountId,category:'',sku:'',source:'manual-alert'};
}
export {clone,empty,validate,date,norm,fingerprint,duplicates,parseAlert};

