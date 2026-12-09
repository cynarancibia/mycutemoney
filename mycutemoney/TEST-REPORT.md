# MyCuteMoney v15.1 — informe de pruebas

Fecha: 9 de diciembre de 2026. Solo archivos y datos locales de prueba. No se modificó producción.

## Pruebas automáticas — 16 aprobadas

Ejecutadas con Node.js: `node --test tests/*.test.mjs`.

- Migración v14 conserva IDs, montos, productos, metas, aprendizaje y extensiones, sin escribir en la clave original.
- Validación de datos corruptos, IDs repetidos, fechas imposibles y movimientos pendientes.
- Deduplicación normalizada por cuenta e identificadores de origen; análisis conservador de alertas.
- Guardado fallido conserva el último estado duradero; pestañas obsoletas se bloquean; aislamiento de espacios.
- Destinos de navegación completos, IDs HTML únicos y carga mediante módulos nativos.
- Contraste de texto principal, texto secundario, botón principal e ingresos: al menos 4,5:1 para los pares comprobados.
- Índice mensual correcto, combinación de filtros y límites de paginación.
- Fixture de 20.000 registros: importes correctos, historial limitado a 25 filas y editores pendientes a 10 por página. El índice tardó aproximadamente 20 ms en una ejecución local; no es garantía de velocidad en otros equipos ni una medición de toda la interfaz.
- Integración de nube simulada: separación invitado/usuario, cambio de cuenta, subida, conflicto sin sobrescritura y conservación offline.

## Comprobaciones de código — aprobadas

`node tools/check.mjs`: sintaxis de JavaScript y existencia de recursos enlazados. SQL de instalación comparado por SHA-256 contra la entrega anterior: idéntico. No requiere una nueva tabla ni cambios de RLS para el rediseño.

## Interfaz local — verificada con datos ficticios

En el navegador se comprobó navegación entre secciones, lista personalizada, creación y edición de movimiento con SKU, búsqueda, wishlist, importación de texto con revisión, detección de duplicado, cuenta manual, candidato de alerta y aprobación. Se verificaron saldo mensual y movimientos recientes, categorización de un pendiente sin crear otro movimiento y persistencia al recargar.

También se importaron 60 movimientos ficticios adicionales: el historial mostró 63 registros en tres páginas, con solo 25 artículos en pantalla, y la búsqueda de un registro devolvió una única fila.

En pantalla de 390 × 844 se revisaron distribución, barra inferior, menú completo y diálogo de pendientes. Se comprobó cierre con Escape. Se detectaron y corrigieron el nombre accesible del menú y el ancho de la selección mensual. Durante las secuencias verificadas no se observaron errores de consola.

## Límites y pruebas pendientes

La prueba adicional de restauración de un respaldo ficticio grande en la interfaz quedó sin resultado por un fallo de la herramienta de navegador; no se da por aprobada. La validación/restauración del modelo y la paginación sí están cubiertas por las pruebas automáticas. No se instaló un auditor externo de accesibilidad; la revisión no acredita conformidad WCAG completa ni sustituye pruebas con lector de pantalla real.

Se mantienen pendientes las pruebas contra un proyecto Supabase aislado: Auth real, confirmación/recuperación por correo y SQL/RLS mediante `tests/rls.sql`. También cámara física, OCR/PDF/Excel representativos, instalación offline en dispositivos y pruebas de correo bancario, Android nativo/Open Banking. Las tres integraciones futuras permanecen deshabilitadas.
