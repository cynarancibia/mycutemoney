import {db,$,money,getMonthIndex,pendingOpen,render,stop} from './app.mjs';
import './cloud.mjs';
import './importer.mjs';
import {bindHistory,resetHistory} from './renderer.mjs';

const titles={resumen:'Resumen',movimientos:'Movimientos',listas:'Mis listas',metas:'Mis metas',importar:'Importar',cuentas:'Mis cuentas',alertas:'Alertas',espacio:'Mi espacio'};
const menu=$('navigation-dialog');
let current='resumen',toastTimer;
function route(initial=false){
  const requested=location.hash.slice(1),id=Object.hasOwn(titles,requested)?requested:'resumen';
  const changed=id!==current;current=id;
  for(const view of document.querySelectorAll('[data-view]'))view.hidden=view.dataset.view!==id;
  for(const link of document.querySelectorAll('[data-route]')){if(link.dataset.route===id)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}
  $('current-page').textContent=titles[id];document.title=titles[id]+' · MyCuteMoney';
  if(menu.open)menu.close();
  if(id!=='movimientos')stop();
  if(!initial&&changed){$('title-'+id).focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
}
window.addEventListener('hashchange',()=>route());
$('open-menu').onclick=()=>menu.showModal();$('close-menu').onclick=()=>menu.close();
for(const link of menu.querySelectorAll('[data-route]'))link.addEventListener('click',()=>{
  if(link.dataset.route===current){menu.close();$('title-'+current).focus({preventScroll:true});}
});
menu.addEventListener('click',e=>{if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close();}});
$('review-pending').onclick=pendingOpen;
document.querySelector('.skip-link').onclick=e=>{e.preventDefault();$('contenido').focus();};
function announce(message){
  if(!message)return;const el=$('app-announcement');el.textContent=message;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.hidden=true;},10000);
}
document.addEventListener('mcm-save-error',e=>announce('No se pudo guardar. '+e.detail+' Conserva un respaldo antes de recargar.'));
for(const id of ['cloud-status','status','wishstatus','importstatus','alert-status']){
  new MutationObserver(()=>{
    const el=$(id),view=el.closest('[data-view]');
    if(view?.hidden&&el.textContent.trim())announce(el.textContent);
    if(id==='cloud-status'){
      const text=el.textContent;
      $('connection-pill').textContent=/Sincronización completada|Datos actualizados desde/.test(text)?'Sincronizado':/Sesión:/.test(text)?'Mi cuenta':/Conflicto/.test(text)?'Revisar cambios':/Sin sincronizar|Pendientes de sincronizar/.test(text)?'Cambios pendientes':'Modo local';
    }
  }).observe($(id),{childList:true,subtree:true,characterData:true});
}
function summary(){
  const index=getMonthIndex();if(!index)return;
  const root=document.createDocumentFragment();
  for(const e of index.rows.slice(0,5)){
    const row=document.createElement('div');row.className='recent-row';
    const icon=document.createElement('span');icon.className='entry-symbol '+e.type;icon.textContent=e.type==='expense'?'−':'+';icon.setAttribute('aria-hidden','true');
    const info=document.createElement('div'),name=document.createElement('strong'),sub=document.createElement('span');name.textContent=e.name;sub.textContent=(e.category||'Por categorizar')+' · '+e.date;sub.className='muted';info.append(name,sub);
    const amount=document.createElement('strong');amount.className='recent-amount '+e.type;amount.textContent=(e.type==='expense'?'−':'+')+money(e.amount);row.append(icon,info,amount);root.append(row);
  }
  if(!index.rows.length){const empty=document.createElement('div');empty.className='empty-state';const symbol=document.createElement('span');symbol.className='empty-symbol';symbol.textContent='♡';symbol.setAttribute('aria-hidden','true');const h=document.createElement('h3');h.textContent='Tu historia empieza aquí';const p=document.createElement('p');p.textContent='Registra un movimiento o consulta otro mes para ver tu actividad.';const a=document.createElement('a');a.href='#movimientos';a.className='button';a.textContent='Registrar mi primer movimiento';empty.append(symbol,h,p,a);root.append(empty);}
  $('recent-entries').replaceChildren(root);
  const wishes=db.wishes||[],complete=wishes.filter(w=>w.saved>=w.price).length;
  $('dream-summary').textContent=wishes.length?wishes.length+' '+(wishes.length===1?'deseo en tu camino':'deseos en tu camino')+(complete?' · '+complete+' '+(complete===1?'meta alcanzada.':'metas alcanzadas.')+'.':' por cumplir.'):'Empieza una meta y celebra cada pequeño ahorro.';
  $('pending-notice').hidden=!index.pending;
  $('pending-description').textContent=index.pending+' '+(index.pending===1?'movimiento espera su categoría.':'movimientos esperan su categoría.');
}
document.addEventListener('mcm-rendered',summary);
document.addEventListener('mcm-saved',()=>{queueMicrotask(()=>summary());});
document.addEventListener('mcm-space-ready',()=>{resetHistory();summary();});
document.addEventListener('mcm-space-changed',()=>{for(const id of ['history-search','history-type','history-account'])$(id).value='';});
bindHistory();
$('month').addEventListener('change',()=>{if(!$('month').value)$('month').value=new Date().toLocaleDateString('sv-SE').slice(0,7);render();resetHistory();});
// Keep existing category filtering while supporting native browser navigation.
route(true);summary();
if('serviceWorker' in navigator&&!['localhost','127.0.0.1'].includes(location.hostname)){
  navigator.serviceWorker.register('./sw.js').catch(()=>announce('El uso sin conexión no pudo prepararse. Puedes seguir usando la app en línea.'));
}
