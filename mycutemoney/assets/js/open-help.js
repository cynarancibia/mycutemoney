/* A local HTML file cannot load the ES-module application. Explain before
   showing an apparently interactive but inactive planner. No data is read. */
if(location.protocol==='file:'){
  const help=document.createElement('div');
  help.setAttribute('role','alert');
  help.style.cssText='position:fixed;inset:0;z-index:99999;background:#faf7fb;padding:32px;display:grid;place-content:center;font:17px/1.7 system-ui;color:#423348;overflow:auto';
  const title=document.createElement('h1');title.textContent='Abre tu planner con el archivo de inicio';
  const p=document.createElement('p');p.textContent='Esta ventana muestra el archivo HTML directamente. Para que funcionen los botones, cierra esta pestaña y haz doble clic en ABRIR-MYCUTEMONEY.cmd dentro de la carpeta descomprimida.';
  const next=document.createElement('p');next.textContent='La app se abrirá en http://127.0.0.1:8780/. No necesitas cambiar nada en Supabase para usar las funciones locales.';
  const note=document.createElement('p');note.textContent='Si Windows solicita Node.js, instala la versión LTS desde nodejs.org y vuelve a abrir el archivo de inicio.';
  for(const el of [title,p,next,note]){el.style.maxWidth='700px';help.append(el)}
  document.body.append(help);
}
