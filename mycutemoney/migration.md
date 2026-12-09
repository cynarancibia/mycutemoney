# Migración segura v14/v15 → v15.1

## Si ya tienes v15

La versión 15.1 conserva exactamente las claves `mcm-v15:guest`, `mcm-v15:user:<id>` y sus metadatos de sincronización, así como el formato de respaldo y la tabla/RPC Supabase. En el mismo origen y perfil del navegador, usa los datos existentes sin volver a importarlos. El archivo SQL entregado es idéntico al anterior: **no lo vuelvas a ejecutar en una base ya instalada**.

Haz un respaldo completo antes de probar. Un origen de pruebas diferente no puede leer los datos del origen anterior: restaura una copia privada solo cuando lo necesites. Cierra y reabre la PWA para actualizar su caché después de un cambio de archivos. No publiques esta entrega sobre producción sin validar primero.

## Antes de comenzar

La v14 almacena todo en `localStorage['finanzas-v1']` bajo el origen del sitio. El ZIP de código no contiene tus movimientos. Cambiar de dominio, puerto o perfil de navegador cambia el acceso a ese almacenamiento.

No borres datos del navegador, no desinstales la PWA ni reemplaces producción. Guarda el ZIP v14. La copia de origen usada aquí se identifica en `BUILD-INFO.json`.

## En el mismo origen de pruebas

Al iniciar, v15 lee y valida `finanzas-v1` solo si no hay un espacio invitado v15. Guarda primero una copia exacta en `mcm-v15:original-v14` y trabaja en `mcm-v15:guest`. Nunca escribe en `finanzas-v1`. Se mantienen IDs, montos, fechas, listas, productos, deseos, categorías aprendidas y campos adicionales; se normaliza “Sin categoría” como pendiente.

Si hay registros inválidos o IDs repetidos, la carga se bloquea en vez de descartarlos silenciosamente. Conserva el original y corrige una copia revisada. No asignes nuevos IDs masivamente ni elimines duplicados sin revisar el origen.

Pulsa “Descargar respaldo completo”. Revisa cantidad y suma de ingresos/gastos por mes, wishlist, listas y productos antes de continuar.

## Si estás en otro origen

La nueva app no puede leer los datos del sitio anterior. En la consola del navegador del origen v14, **si sabes usarla**, obtén `localStorage.getItem('finanzas-v1')` y guarda el texto íntegro en un archivo JSON privado; no lo pegues en chats públicos ni repositorios. Puedes restaurar ese JSON crudo en v15. Si prefieres no usar la consola, conserva el origen anterior hasta disponer de ayuda para exportar el respaldo integral. El CSV antiguo no recupera deseos ni productos.

## Llevarlo a tu cuenta

1. Configura y verifica primero el proyecto Supabase de pruebas como indica README.
2. En modo local, descarga y revisa el respaldo completo.
3. Inicia sesión. El espacio de usuario se abre por separado; no importa tus datos de invitado automáticamente.
4. Si ya hay datos en la nube, revisa y carga esa versión antes de decidir una migración. No mezcles cuentas.
5. En una cuenta vacía pulsa “Copiar datos locales a mi cuenta”; comprueba el correo de destino en la confirmación. Se descarga otra copia previa.
6. Revisa balances y pulsa “Sincronizar ahora”. Confirma el mensaje de éxito.
7. En otro dispositivo entra con la misma cuenta, sincroniza y carga la versión de la nube si se solicita. Repite la comparación de movimientos, saldos y deseos.

La copia es completa, no una importación que genere nuevos IDs. Repetirla sobre una cuenta con movimientos, cuentas o deseos se bloquea. Restaurar un JSON reemplaza el espacio actual, pide confirmación y descarga una copia antes; no fusiona respaldos automáticamente.

## Reversión

Para pruebas locales puedes volver al código v14 y a su origen original: `finanzas-v1` permanece intacto. La v14 no verá nuevos cambios creados en v15. Descarga un respaldo v15 antes de revertir para conservarlos. No elimines la tabla Supabase para revertir la interfaz; conserva una exportación independiente.

No se propone aplicar este cambio a producción hasta superar las pruebas Auth/RLS y las comparaciones con tus datos reales en un entorno separado.
