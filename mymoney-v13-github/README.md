# MyMoney — Mis Finanzas Kawaii v13

Aplicación estática de finanzas personales en CLP. Sin compilación ni servidor de datos.

## Desarrollo
Ejecutar `python -m http.server 8000` desde la raíz y abrir http://localhost:8000.

## GitHub y Cloudflare Pages
Subir el contenido de esta carpeta a la raíz del repositorio. En Cloudflare Pages conectar GitHub, rama main, framework None, sin comando de build y directorio de salida `.`. Abrir la URL HTTPS en el celular y añadir a inicio desde Safari o instalar desde Chrome.

## Datos y límites
Se conserva la clave localStorage `finanzas-v1`. Los datos no migran entre orígenes ni dispositivos. El CSV existente exporta movimientos, no un respaldo integral. No borrar el archivo anterior hasta verificar los datos. No subir cartolas ni respaldos a GitHub. El service worker guarda la interfaz y las funciones locales tras una primera visita en línea; los lectores externos PDF, Excel y OCR requieren conexión para cargar sus dependencias. El escáner de códigos depende del navegador. Para actualizaciones cambiar la versión de CACHE en sw.js.
