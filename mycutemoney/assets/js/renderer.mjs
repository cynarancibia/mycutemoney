import {buildMonthIndex,filterHistory,pageSlice} from './ledger.mjs';
let page=1,lastContext,lastIndex;
const node=(tag,text,className)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el};

export function resetHistory(){page=1;if(lastContext)renderHistory(lastContext,lastIndex);}
export function renderLedger(context){
  const {db,$,money,options,decorateList,persist,onEdit,onDelete}=context;
  const index=buildMonthIndex(db.entries,$('month').value);lastContext=context;lastIndex=index;
  const {income:inc,expense:out}=index;
  $('balance').textContent=money(inc-out);$('income').textContent=money(inc);$('expense').textContent=money(out);
  const pct=inc>0?out/inc*100:0,defined=inc>0||out===0,fmt=n=>n.toLocaleString('es-CL',{maximumFractionDigits:1})+'%';
  $('spending-percent').textContent=defined?fmt(pct):'—';
  const width=defined?Math.min(100,pct):100;
  $('spending-fill').style.width=width+'%';
  $('spending-fill').style.background=!defined||pct>=90?'#cf6984':pct>=75?'#c58b4d':'#7bad91';
  $('spending-track').setAttribute('aria-valuenow',String(width));
  $('spending-track').setAttribute('aria-valuetext',defined?fmt(pct)+' gastado':'Sin ingresos registrados');
  $('spending-amount').textContent=money(out)+' de '+money(inc);
  $('spending-left').textContent=inc>0?(pct<=100?fmt(100-pct)+' disponible':money(out-inc)+' de exceso'):'Sin ingresos registrados';
  $('spending-warning').hidden=out<=inc;
  $('spending-warning').textContent=inc===0?'Tienes gastos sin ingresos registrados.':'Tus gastos superan tus ingresos del mes.';
  const old=$('filter').value;
  options($('filter'),['Todas',...new Set([...db.lists.expense,...db.lists.income])]);
  if([...$('filter').options].some(o=>o.value===old))$('filter').value=old;
  const listRoot=document.createDocumentFragment();
  for(const t of ['expense','income']){
    listRoot.append(node('h3',t==='expense'?'Gastos':'Ingresos','group-heading'));
    if(!db.lists[t].length)listRoot.append(node('p','Todavía no tienes listas de este tipo.','empty-inline'));
    for(const c of db.lists[t]){
      const key=JSON.stringify([t,c]),group=index.groups.get(key)||{total:0,entries:[]};
      const d=node('div'),r=node('div',undefined,'list-row'),label=node('span',c+' · '+money(group.total));
      r.append(label);decorateList(d,r,label,t,c);d.append(r);
      const bar=node('div',undefined,'bar'),fill=node('span');fill.style.width=Math.min(100,group.total/(t==='expense'?out||1:inc||1)*100)+'%';bar.append(fill);d.append(bar);
      const toggle=node('button',db.closed[key]?'›':'⌄','category-toggle');toggle.type='button';
      toggle.setAttribute('aria-label','Mostrar u ocultar movimientos de '+c);toggle.setAttribute('aria-expanded',String(!db.closed[key]));r.prepend(toggle);
      const detail=node('div',undefined,'category-detail');detail.hidden=!!db.closed[key];
      const populate=()=>{detail.replaceChildren();if(!group.entries.length)detail.textContent='Sin movimientos este mes';
        for(const e of group.entries.slice(0,30)){const line=node('div',undefined,'category-line');line.append(node('span',e.name+' · '+e.date),node('strong',money(e.amount)));detail.append(line)}
        if(group.entries.length>30){const b=node('button','Ver los '+group.entries.length+' movimientos');b.type='button';b.onclick=()=>{$('filter').value=c;location.hash='movimientos';resetHistory();};detail.append(b)}
      };
      if(!detail.hidden)populate();
      toggle.onclick=()=>{db.closed[key]=!db.closed[key];if(!persist())return;detail.hidden=!!db.closed[key];toggle.textContent=detail.hidden?'›':'⌄';toggle.setAttribute('aria-expanded',String(!detail.hidden));if(!detail.hidden)populate();};
      d.append(detail);listRoot.append(d);
    }
  }
  $('lists').replaceChildren(listRoot);
  const account=$('history-account'),selected=account.value;
  account.replaceChildren(new Option('Todas las cuentas',''),...(db.accounts||[]).map(a=>new Option(a.name,a.id)));
  account.value=[...account.options].some(o=>o.value===selected)?selected:'';
  renderHistory(context,index);
  return index;
}
function renderHistory(context,index){
  const {db,$,money,onEdit,onDelete}=context;
  const filtered=filterHistory(index.rows,{category:$('filter').value,type:$('history-type').value,account:$('history-account').value,query:$('history-search').value});
  const paged=pageSlice(filtered,page,25);page=paged.page;
  const root=document.createDocumentFragment();
  if(!filtered.length){const empty=node('div',undefined,'empty-state');empty.append(node('span','♡','empty-symbol'),node('h3','Un espacio para empezar'),node('p',db.entries.length?'No hay movimientos con estos filtros. Prueba otra búsqueda.':'Registra tu primer movimiento y empieza a cuidar tus metas.'));root.append(empty);}
  for(const e of paged.items){
    const row=node('article',undefined,'entry'),symbol=node('span',e.type==='expense'?'−':'+','entry-symbol '+e.type),info=node('div',undefined,'entry-info');symbol.setAttribute('aria-hidden','true');
    info.append(node('strong',e.name),node('div',e.date+' · '+(e.category||'Por categorizar')+(e.sku?' · '+e.sku:''),'muted'));
    const amount=node('strong',(e.type==='expense'?'−':'+')+money(e.amount),'entry-amount '+e.type);
    const actions=node('div',undefined,'entry-actions');
    const edit=node('button','Editar');edit.type='button';edit.setAttribute('aria-label','Editar '+e.name);edit.onclick=()=>onEdit(e);
    const del=node('button','Eliminar','danger');del.type='button';del.setAttribute('aria-label','Eliminar '+e.name);del.onclick=()=>onDelete(e);
    actions.append(edit,del);row.append(symbol,info,amount,actions);root.append(row);
  }
  $('history').replaceChildren(root);
  $('history-summary').textContent=filtered.length+' movimientos · Página '+page+' de '+paged.pages;
  $('history-prev').disabled=page===1;$('history-next').disabled=page===paged.pages;
}
export function bindHistory(){
  for(const id of ['filter','history-type','history-account'])document.getElementById(id).onchange=resetHistory;
  let timer;document.getElementById('history-search').oninput=()=>{clearTimeout(timer);timer=setTimeout(resetHistory,120);};
  for(const [id,delta] of [['history-prev',-1],['history-next',1]])document.getElementById(id).onclick=()=>{page+=delta;renderHistory(lastContext,lastIndex);document.getElementById('history-heading').focus();};
}
