import {clone,empty,validate} from './domain.mjs';

/** A private local snapshot per space. Receives storage explicitly for tests. */
export class SnapshotStore {
  constructor(storage,notify=()=>{}){this.storage=storage;this.notify=notify;this.key='mcm-v15:guest';this.blocked=false;this.expected=undefined;this.lastData=null;}
  load(){
    const own=this.storage.getItem(this.key);this.expected=own;
    let raw=own;
    if(!own&&this.key==='mcm-v15:guest'){
      raw=this.storage.getItem('finanzas-v1');
      if(raw&&!this.storage.getItem('mcm-v15:original-v14'))this.storage.setItem('mcm-v15:original-v14',raw);
    }
    const data=raw?validate(JSON.parse(raw)):empty();
    this.lastData=clone(data);return data;
  }
  save(data){
    if(this.blocked)throw Error('Este espacio está bloqueado para proteger tus datos.');
    if(this.expected!==undefined&&this.storage.getItem(this.key)!==this.expected){this.blocked=true;throw Error('Hay cambios en otra pestaña.');}
    const next=validate(data),serialized=JSON.stringify(next);
    // Keep lastData and expected unchanged when quota/security errors prevent persistence.
    this.storage.setItem(this.key,serialized);
    this.expected=serialized;this.lastData=next;this.notify();
    return next;
  }
  adopt(data){
    const next=validate(data),serialized=JSON.stringify(next);
    this.storage.setItem(this.key,serialized);
    this.expected=serialized;this.lastData=clone(next);this.blocked=false;return next;
  }
}
// Delay access to the browser storage getter until load/save, where errors can
// be shown without crashing module initialization in privacy-restricted contexts.
export const store=typeof document==='undefined'?null:new SnapshotStore({
  getItem:key=>globalThis.localStorage.getItem(key),
  setItem:(key,value)=>globalThis.localStorage.setItem(key,value)
},()=>document.dispatchEvent(new Event('mcm-saved')));
