import {norm} from './domain.mjs';

/** One pass builds totals and category groups for the selected month. */
export function buildMonthIndex(entries,month){
  const result={month,income:0,expense:0,rows:[],groups:new Map(),pending:0,count:entries.length};
  for(const e of entries){
    if(!e.category||e.category==='Sin categoría')result.pending++;
    if(!e.date.startsWith(month))continue;
    result.rows.push(e);result[e.type]+=e.amount;
    const key=JSON.stringify([e.type,e.category||'']);
    let group=result.groups.get(key);if(!group){group={total:0,entries:[]};result.groups.set(key,group)}
    group.total+=e.amount;group.entries.push(e);
  }
  result.rows.sort((a,b)=>b.date.localeCompare(a.date)||String(b.id).localeCompare(String(a.id)));
  return result;
}
export function filterHistory(rows,{category='Todas',type='',account='',query=''}={}){
  const q=norm(query);
  return rows.filter(e=>(category==='Todas'||e.category===category)&&(!type||e.type===type)&&(!account||e.accountId===account)&&(!q||norm(e.name+' '+e.category+' '+(e.sku||'')).includes(q)));
}
export function pageSlice(rows,requested=1,size=25){
  const pages=Math.max(1,Math.ceil(rows.length/size)),page=Math.min(pages,Math.max(1,Math.trunc(requested)||1));
  return {page,pages,items:rows.slice((page-1)*size,page*size),total:rows.length};
}
