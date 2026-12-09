import * as MCM from './domain.mjs';
import {store as MCMStore} from './store.mjs';
import {db,setDB,$,money,persist,render,reset,cats,wishReset,wishRender,stop} from './app.mjs';

/* v15 integration. No network requests before explicit authentication or restored session. */
(()=>{
'use strict';
const client=globalThis.supabase?.createClient('https://rtxnpzzisbgxubpgwarm.supabase.co','sb_publishable_s_32_g-HsoLIh7JUNUpeVw_VG2L_ES8',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
let user=null,busy=false,conflict=false,accountEdit=null,generation=0,debounce;
const status=t=>$('cloud-status').textContent=t;
const metaKey=()=>MCMStore.key+':sync';
const readMeta=()=>JSON.parse(localStorage.getItem(metaKey())||'{"version":0,"dirty":true}');
let meta=readMeta();
const saveMeta=()=>localStorage.setItem(metaKey(),JSON.stringify(meta));
function download(d,name){const u=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
const backup=()=>download({format:'mycutemoney',version:15,exportedAt:new Date().toISOString(),data:db},'mycutemoney-backup-'+Date.now()+'.json');
$('backup').onclick=backup;
function repaint(){reset();wishReset();cats();render();wishRender();extras();}
function setData(d){const next=MCMStore.adopt(d);setDB(next);repaint();document.dispatchEvent(new Event('mcm-space-ready'));}
function save(){if(!persist()){alert('No se pudo guardar. Descarga un respaldo.');return false;}extras();render();return true;}
function optionsFor(id){const s=$(id),old=s.value;s.replaceChildren(new Option('Sin cuenta',''));for(const a of db.accounts||[])if(!a.archived||old===a.id)s.add(new Option(a.name+' · '+a.bank+(a.archived?' (archivada)':''),a.id));s.value=[...s.options].some(x=>x.value===old)?old:'';}
function extras(){
 for(const id of ['entry-account','import-account','alert-account'])optionsFor(id);
 const balances=new Map();for(const e of db.entries)balances.set(e.accountId,(balances.get(e.accountId)||0)+(e.type==='income'?e.amount:-e.amount));const root=$('account-list');root.replaceChildren();
 for(const a of db.accounts||[]){
 const card=document.createElement('article');card.className='pending-card';
 const p=document.createElement('p');p.className='account-summary';const balance=a.opening+(balances.get(a.id)||0);p.textContent=a.name+' · '+a.bank+' · '+(a.last4?'•••• '+a.last4:'Sin dígitos')+' · Saldo calculado '+money(balance)+(a.archived?' · Archivada':'');card.append(p);
 const editButton=document.createElement('button');editButton.textContent='Editar';editButton.onclick=()=>{accountEdit=a.id;for(const k of ['name','bank','last4','opening'])$('account-'+k).value=a[k];$('account-cancel').hidden=false;};card.append(editButton);
 const archive=document.createElement('button');archive.textContent=a.archived?'Reactivar':'Archivar';archive.onclick=()=>{a.archived=!a.archived;save();};card.append(archive);root.append(card);
 }
 if(!$('alert-list').contains(document.activeElement))alertsRender();
}
$('account-cancel').onclick=()=>{accountEdit=null;$('account-form').reset();$('account-cancel').hidden=true;};
$('account-form').onsubmit=e=>{e.preventDefault();const opening=Number($('account-opening').value);if(!Number.isSafeInteger(opening))return;const a={id:accountEdit||crypto.randomUUID(),name:$('account-name').value.trim(),bank:$('account-bank').value.trim(),last4:$('account-last4').value,opening,currency:'CLP',archived:false};if(!a.name||!a.bank||!/^\d{0,4}$/.test(a.last4))return;db.accounts??=[];const old=db.accounts.find(x=>x.id===a.id);if(old)a.archived=old.archived;db.accounts=db.accounts.filter(x=>x.id!==a.id);db.accounts.push(a);if(save())$('account-cancel').click();};
function alertsRender(){
 const root=$('alert-list');root.replaceChildren();
 for(const a of (db.alerts||[]).filter(x=>x.status==='pending')){
 const card=document.createElement('form');card.className='pending-card';const c=a.candidate,controls={};
 for(const [key,label,type] of [['name','Descripción','text'],['amount','Monto CLP','number'],['date','Fecha','date']]){const l=document.createElement('label');l.textContent=label;const input=document.createElement('input');input.type=type;input.value=c[key];input.required=true;if(type==='number'){input.min=1;input.step=1;}l.append(input);card.append(l);controls[key]=input;}
 for(const [key,label,choices] of [['type','Tipo',[['expense','Gasto'],['income','Ingreso']]],['accountId','Cuenta',[['','Sin cuenta'],...(db.accounts||[]).map(x=>[x.id,x.name])]]]){const l=document.createElement('label');l.textContent=label;const input=document.createElement('select');choices.forEach(([v,n])=>input.add(new Option(n,v)));input.value=c[key];l.append(input);card.append(l);controls[key]=input;}
 const note=document.createElement('p');note.textContent=db.entries.some(e=>MCM.duplicates(e,c))?'Posible duplicado: revisa cuenta, fecha, monto y descripción.':'Quedará pendiente de categoría.';card.append(note);
 const accept=document.createElement('button');accept.className='primary';accept.textContent='Aprobar movimiento';card.append(accept);
 const reject=document.createElement('button');reject.type='button';reject.textContent='Descartar';reject.onclick=()=>{a.status='dismissed';save();};card.append(reject);
 card.onsubmit=e=>{e.preventDefault();const x={...c};for(const k of Object.keys(controls))x[k]=k==='amount'?Number(controls[k].value):controls[k].value;if(!MCM.date(x.date)||!x.name.trim()||!Number.isSafeInteger(x.amount)||x.amount<1)return;
 if(db.entries.some(e=>MCM.duplicates(e,x))){$('alert-status').textContent='No se agregó: posible duplicado. Si son compras distintas, verifica y diferencia su descripción.';return;}
 const entry={...x,id:'alert-'+a.id,category:'',sku:''};db.entries.push(entry);a.status='accepted';a.entryId=entry.id;if(save())$('alert-status').textContent='Movimiento aprobado y guardado en Pendientes.';};
 root.append(card);
 }
}
$('detect-alert').onclick=()=>{try{const c=MCM.parseAlert($('alert-text').value,$('alert-account').value);db.alerts??=[];if(db.alerts.some(a=>MCM.duplicates(a.candidate,c)))throw Error('Esta alerta ya fue revisada o está pendiente.');db.alerts.push({id:crypto.randomUUID(),status:'pending',candidate:c,createdAt:new Date().toISOString()});if(save()){$('alert-text').value='';$('alert-status').textContent='Candidato detectado. Revisa y aprueba sus campos.';}}catch(e){$('alert-status').textContent=e.message;}};
$('restore').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>8*1024*1024)throw Error('Respaldo mayor a 8 MB.');const raw=JSON.parse(await f.text());const d=MCM.validate(raw.format==='mycutemoney'?raw.data:raw);if(!confirm('Restaurar reemplaza los datos del espacio actual. Se descargará antes un respaldo completo. ¿Continuar?'))return;backup();setData(d);meta.dirty=true;saveMeta();status('Respaldo restaurado localmente. Sincroniza para guardarlo en tu cuenta.');}catch(err){status('No se restauró: '+err.message);}finally{e.target.value='';}};
async function sync(){
 if(!user||busy||conflict||MCMStore.blocked)return;busy=true;const owner=user.id,gen=generation;
 try{
 const {data:remote,error}=await client.from('mcm_v15_vaults').select('version,payload').eq('user_id',owner).maybeSingle();if(error)throw error;if(gen!==generation||MCMStore.blocked)return;
 if(remote&&remote.version!==meta.version){
 if(meta.dirty){conflict=true;$('cloud-download').hidden=false;status('Conflicto: hay cambios en otro dispositivo. Tus datos locales se conservan. Descarga tu respaldo y revisa la versión de la nube.');return;}
 setData(remote.payload);meta={version:remote.version,dirty:false};saveMeta();status('Datos actualizados desde la nube.');return;
 }
 if(meta.dirty){
 const payload=MCM.validate(db);const serialized=JSON.stringify(db);const {data,error:writeError}=await client.rpc('mcm_v15_save',{p_expected:meta.version,p_payload:payload});if(writeError)throw writeError;if(gen!==generation)return;
 meta.version=data;meta.dirty=JSON.stringify(db)!==serialized;saveMeta();
 }
 status('Sincronización completada · '+(meta.dirty?'Hay nuevos cambios pendientes.':new Date().toLocaleTimeString('es-CL')));
 }catch(e){status('Sin sincronizar: '+e.message+'. Los datos locales se conservan.');if(/conflict/i.test(e.message)){conflict=true;$('cloud-download').hidden=false;}}
 finally{busy=false;}
}
$('sync').onclick=sync;
$('cloud-download').onclick=async()=>{if(!user||busy)return;busy=true;const gen=generation;try{const {data,error}=await client.from('mcm_v15_vaults').select('version,payload').eq('user_id',user.id).single();if(error)throw error;if(gen!==generation)return;const d=MCM.validate(data.payload);download({format:'mycutemoney',version:15,data:d},'mycutemoney-version-nube.json');if(!confirm('Se descargó la versión de la nube para revisar. ¿Cargarla ahora? Se descargará también tu respaldo local. Esto reemplazará el espacio local actual.'))return;backup();setData(d);meta={version:data.version,dirty:false};saveMeta();conflict=false;$('cloud-download').hidden=true;status('Versión de la nube cargada. Tus cambios anteriores están en el respaldo.');}catch(e){status(e.message);}finally{busy=false;}};
$('migrate').onclick=()=>{try{const original=localStorage.getItem('mcm-v15:guest')||localStorage.getItem('finanzas-v1');if(!original)throw Error('No hay datos locales para copiar.');if(db.entries.length||db.wishes.length||db.accounts.length)throw Error('La cuenta debe estar vacía para evitar mezclar o duplicar datos. Usa un respaldo y revisa antes de reemplazar.');const d=MCM.validate(JSON.parse(original));if(!confirm('¿Copiar los datos locales a la cuenta '+user.email+'? Los originales se conservan.'))return;download({format:'mycutemoney',version:15,data:d},'mycutemoney-antes-migracion.json');setData(d);meta.dirty=true;saveMeta();status('Copia local lista. Pulsa Sincronizar ahora para subirla.');}catch(e){status(e.message);}};
async function switchUser(next){
 if((user?.id||null)===(next?.id||null))return;
 generation++;clearTimeout(debounce);stop();user=next;conflict=false;accountEdit=null;$('account-form').reset();$('account-cancel').hidden=true;$('auth-password').value='';$('alert-text').value='';$('alert-status').textContent='';$('status').textContent='';$('wishstatus').textContent='';$('pending-status').textContent='';if($('pending-panel').open)$('pending-panel').close();document.dispatchEvent(new Event('mcm-space-changed'));
 MCMStore.key=next?'mcm-v15:user:'+next.id:'mcm-v15:guest';
 try{const stored=localStorage.getItem(MCMStore.key);setData(stored?JSON.parse(stored):(next?MCM.empty():MCMStore.load()));meta=readMeta();}catch(e){setDB(MCM.empty());MCMStore.blocked=true;repaint();status('Datos locales inválidos: '+e.message);return;}
 $('auth-form').hidden=!!next;for(const id of ['logout','sync','migrate'])$(id).hidden=!next;$('cloud-download').hidden=true;
 status(next?'Sesión: '+next.email+' · Sincroniza para comprobar la nube.':'Modo local · Sin conexión bancaria');
 if(next)await sync();
}
const authAction=async fn=>{try{if(!client)throw Error('Biblioteca de autenticación no disponible.');const {data,error}=await fn();if(error)throw error;if(data?.user&&!data?.session)status('Revisa tu correo para confirmar la cuenta.');}catch(e){status('Autenticación: '+e.message);}};
const credentials=()=>({email:$('auth-email').value.trim(),password:$('auth-password').value});
$('auth-form').onsubmit=e=>{e.preventDefault();authAction(()=>client.auth.signInWithPassword(credentials()));};
$('signup').onclick=()=>{if(!$('auth-form').reportValidity())return;authAction(()=>client.auth.signUp(credentials()));};
$('recover').onclick=()=>{if(!$('auth-email').reportValidity())return;authAction(async()=>{const result=await client.auth.resetPasswordForEmail($('auth-email').value.trim(),{redirectTo:location.origin+location.pathname});if(!result.error)status('Si la cuenta existe, recibirás un correo de recuperación.');return result;});};
$('logout').onclick=async()=>{if(busy)return status('Espera que termine la sincronización antes de cerrar sesión.');await authAction(()=>client.auth.signOut({scope:'local'}));};
document.addEventListener('mcm-form-reset',()=>optionsFor('entry-account'));
document.addEventListener('mcm-saved',()=>{extras();meta.dirty=true;if(user&&!conflict)status('Cambios guardados localmente · Pendientes de sincronizar.');try{saveMeta();}catch{}clearTimeout(debounce);if(user)debounce=setTimeout(sync,1500);});
window.addEventListener('online',sync);
window.addEventListener('storage',e=>{if(e.key===MCMStore.key){MCMStore.blocked=true;clearTimeout(debounce);status('Este espacio cambió en otra pestaña. Descarga un respaldo y recarga antes de seguir.');}});
if(client){
 client.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY')setTimeout(async()=>{const password=prompt('Nueva contraseña (mínimo 8 caracteres):');if(password&&password.length>=8)await authAction(()=>client.auth.updateUser({password}));},0);setTimeout(()=>switchUser(session?.user||null),0);});
 client.auth.getSession().then(({data,error})=>{if(error)status(error.message);else switchUser(data.session?.user||null);});
}else status('Modo local: no se pudo cargar la biblioteca de autenticación.');
extras();
})();
