# MyCuteMoney v15.1

Entrega local del 9 de diciembre de 2026. Aplicación estática con JavaScript moderno en módulos ES, HTML semántico y CSS adaptable, sin compilación ni instalación de paquetes, en español y CLP, basada en la copia `mycutemoney-v14.zip` encontrada en Descargas. El archivo solicitado `/mnt/data/mycutemoney-v14(1).zip` no estaba disponible en este entorno; no se puede asegurar que ambas copias sean idénticas. La instalación del esquema y las pruebas automatizadas son independientes de publicar los archivos de la app. Esta actualización no modifica datos ni configuración de Supabase.

## Publicación desde este repositorio

Los archivos de la aplicación están en `mycutemoney/`. Conserva la configuración de publicación que apuntaba a esa carpeta. Para Cloudflare Pages, el contenido publicado debe ser el de `mycutemoney/` (o salida `.` si la raíz del proyecto ya es esa carpeta). No hace falta compilar ni instalar dependencias.

Después de publicar, en Supabase → Authentication → URL Configuration, configura Site URL con la dirección HTTPS real de la aplicación y añádela a Redirect URLs. Mantén también la dirección local solo si sigues probando desde el PC. Nunca uses una URL local para acceder desde otro dispositivo. No es necesario volver a ejecutar el SQL de v15 si ya está instalado.

## Abrir en Windows

Descomprime toda la carpeta y abre `ABRIR-MYCUTEMONEY.cmd`. Requiere Node.js instalado y abre `http://127.0.0.1:8780/`. Mantén abierta la ventana del servidor mientras uses la app. Al abrir directamente `index.html` aparece una explicación: los navegadores bloquean los módulos en `file://`.

## Mejoras de esta entrega

- Navegación por secciones: resumen, movimientos, listas, metas, importación, cuentas, alertas y mi espacio. En móvil hay accesos inferiores y un menú completo con diálogo nativo.
- Resumen visual, cinco movimientos recientes, avisos de pendientes y atajo para registrar. Se conserva el conejo y la paleta rosa, menta y lila.
- Historial con búsqueda que ignora acentos y mayúsculas, filtros combinables y 25 registros por página. La búsqueda espera 120 ms de pausa al escribir antes de filtrar.
- El cálculo mensual agrupa totales y listas en un solo recorrido; los detalles por lista muestran hasta 30 registros y ofrecen el historial completo. Los pendientes muestran 10 editores por página y solo se construyen al abrir el diálogo.
- Módulos separados para dominio/validación, almacenamiento, agrupación, renderizado, importación, nube y navegación. Sin dependencia de React o de un paso de compilación. Se intentó instalar React/TypeScript/Vite, pero la descarga fue denegada por la política del entorno; no se incluyen paquetes incompletos ni se afirma haber usado React.
- Enlace para saltar al contenido, foco visible, títulos enfocados al navegar, controles con nombre accesible, teclado/Escape en diálogos, estados anunciables, objetivos táctiles y respeto de movimiento reducido. Los pares principales de texto superan 4,5:1 en pruebas de contraste; no es una certificación WCAG completa.
- Si falla el guardado local, la copia duradera anterior se mantiene recuperable. Se preservan el espacio v15, los IDs y el SQL anterior; no hace falta una nueva migración del servidor para usar la interfaz 15.1.

## Qué incluye

- Diseño kawaii, planner mensual, categorías reordenables, historial, pendientes, wishlist, SKU, cámara e importación de la v14 conservados.
- Registro, inicio de sesión, confirmación y recuperación de contraseña con Supabase Auth. URL y clave pública proporcionadas incluidas en `assets/js/cloud.mjs`; no hay claves secretas.
- Espacios locales separados para invitado y cada usuario, respaldo JSON integral y restauración validada.
- Sincronización del documento financiero completo por usuario, con versión atómica en PostgreSQL. Conserva campos de la v14 y eliminaciones; evita un esquema nuevo que pierda listas, productos o deseos.
- Cuentas manuales con institución, alias, últimos cuatro dígitos, saldo inicial, edición y archivo. Asignación en formulario, importador y edición de pendientes.
- Alertas pegadas manualmente: detección conservadora, corrección, aprobación y descarte. Solo al aprobar se crea un movimiento pendiente de categoría.
- Deduplicación por cuenta, fecha, tipo, monto y descripción normalizada; contrato para identificadores externos futuros.

## Probar sin tocar producción

1. Descomprime el ZIP en una carpeta nueva. Mantén el original v14 y su navegador sin borrar datos.
2. Sirve esta carpeta con un servidor estático local; por ejemplo `python -m http.server 8000` si tienes Python, o la extensión Live Server de tu editor. Abre `http://localhost:8000`. No uses `file://`: PWA y autenticación requieren un origen web.
3. El modo local funciona sin SQL ni cuenta. Usa solo información ficticia durante las pruebas.
4. Para probar la nube, crea un proyecto Supabase separado y gratuito. Cambia **en la copia de pruebas** la URL y publishable key de `assets/js/cloud.mjs` por las del proyecto de pruebas. La entrega contiene las credenciales públicas solicitadas, pero no se contactó ese proyecto para escribir datos ni crear usuarios.
5. Ejecuta `supabase-setup.sql` una sola vez en ese proyecto vacío. Es una instalación inicial deliberadamente no idempotente: si las tablas ya existen, se detiene sin recrearlas ni eliminar datos.
6. Habilita Email en Auth, configura Site URL y Redirect URLs con el origen exacto de pruebas. Confirma el correo antes de entrar. Para recuperación, usa ese mismo origen; al volver se solicitará la nueva contraseña. SMTP, límites de envío y destinatarios autorizados dependen de la configuración de tu proyecto; no se configuraron en esta entrega.
7. Ejecuta `tests/rls.sql` solo en ese proyecto desechable. Prueba dos cuentas en navegadores separados y sigue `TEST-REPORT.md`.

## Sincronización y conflictos

Guardar escribe primero en el navegador. Con sesión activa se intenta subir tras 1,5 segundos; también hay un botón manual y reintento al recuperar la conexión. No es un canal Realtime ni un agente ejecutándose en segundo plano: pulsa Sincronizar al cambiar de dispositivo.

Cada usuario tiene una fila privada en `mcm_v15_vaults`. RLS permite leer solo la propia. No hay permisos de escritura directa para clientes; la función `mcm_v15_save` usa el usuario de la sesión y compara la versión en una transacción. No recibe un ID de propietario del cliente. Un fallo o conflicto conserva la copia local.

Si dos dispositivos editan desde la misma versión, el segundo se detiene. No se fusionan automáticamente cambios financieros. Descarga tu respaldo; “Revisar y cargar versión de la nube” descarga la nube y pide confirmación antes de reemplazar el espacio local, descargando también la versión local. Para recuperar cambios, revisa ambos respaldos e incorpora los registros faltantes conscientemente. Una pestaña con datos antiguos se bloquea al detectar otra escritura; exporta antes de recargar.

Un navegador nuevo puede mostrar conflicto con una nube existente porque su copia inicial es independiente. Carga la versión de la nube; no copies datos locales de nuevo. La migración a una cuenta es explícita y requiere un espacio financiero vacío.

## Seguridad y límites

- Los datos y sesiones del navegador no están cifrados por esta aplicación. Cerrar sesión separa los espacios de la interfaz y conserva la caché local para recuperación; no equivale a borrar datos de un equipo compartido. No uses un perfil de navegador compartido para registros privados.
- Los respaldos JSON contienen información financiera. Guárdalos de forma privada. El CSV sigue siendo una exportación de movimientos; no es un respaldo completo ni conserva cuentas, deseos o relaciones.
- Límite de documento/restauración: 8 MiB, además de la cuota disponible de localStorage (que suele ser menor). Se avisa si falla el guardado; exporta inmediatamente. No se suben PDF ni fotos. La descripción del candidato se obtiene del texto pegado y puede contener el mensaje completo: revísala antes de sincronizar. Tanto candidatos guardados como movimientos aprobados forman parte del documento sincronizado.
- Los lectores PDF, Excel y OCR de v14 siguen cargando dependencias externas cuando se usan. Requieren conexión inicial y pueden fallar según el documento. La cámara y el detector de códigos dependen del navegador. No se verificaron físicamente cámaras ni todos los formatos bancarios.
- Una huella coincidente es un posible duplicado, no prueba de identidad bancaria. Dos compras legítimas idénticas deben diferenciarse tras revisión; alertas y cartolas no se enlazan de manera infalible si el banco cambia la descripción.
- El service worker incluye los módulos nuevos y solo cachea recursos del mismo origen; en localhost se desactiva el registro para facilitar las pruebas de cambios. En un dominio HTTPS, no cachea Auth ni respuestas de Supabase. En pruebas de actualizaciones, puede ser necesario cerrar y reabrir la app para cargar los recursos nuevos.
- No hay pruebas reales contra tu Supabase, envío real de correos, conexiones bancarias, APK ni publicación realizadas. No presentar esta entrega como verificación de producción.

## Presupuesto objetivo $0 CLP

La app no requiere un servicio de IA ni APIs bancarias de pago para el uso manual. Puede comenzar en el plan gratuito de Supabase sujeto a cuotas; incluye 500 MB por proyecto y puede pausar proyectos con poca actividad. Los costos futuros de SMTP, proveedor bancario, dominio, publicación móvil o cuotas ampliadas no se presuponen gratuitos. Ninguna suscripción fue contratada.

Fuentes oficiales consultadas: [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [claves públicas](https://supabase.com/docs/guides/getting-started/api-keys), [Auth](https://supabase.com/docs/reference/javascript/auth), [precios](https://supabase.com/pricing), [pausas del plan gratuito](https://supabase.com/docs/guides/platform/free-project-pausing).

## Estructura y pruebas

`index.html`, `assets/`, `manifest.json`, `sw.js`: aplicación instalable web. `supabase-setup.sql`: instalación del esquema. `migration.md`: conservación y reversión. `integrations/`: límites para conectores futuros. `tests/`: pruebas reproducibles. `TEST-REPORT.md`: resultados y pendientes.

Con Node.js 20 o posterior: `node --test tests/*.test.mjs` y `node tools/check.mjs`. No necesitan instalar paquetes. La prueba de nube simula Auth y la base de datos; no reemplaza una prueba real de PostgreSQL/RLS. Para abrir el planner: `node tools/serve.mjs`, luego visita `http://127.0.0.1:8780`.

Biblioteca distribuida: `@supabase/supabase-js` 2.89.0 UMD, descargada de jsDelivr, licencia MIT. Las dependencias PDF.js, SheetJS y Tesseract conservan las referencias de la v14. No se añadieron analítica ni rastreadores.
