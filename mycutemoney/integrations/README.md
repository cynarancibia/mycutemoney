# Conectores futuros: deshabilitados

`providers.js` define capacidades y un normalizador de eventos. No realiza solicitudes, no registra listeners y no contiene secretos. `assertEnabled` rechaza todos los proveedores actuales. No es una implementación de OAuth, Android ni Open Banking.

## Contrato de entrada futuro

Un backend autenticado verificará propietario de cuenta, consentimiento e identidad de la fuente antes de aceptar: `provider` (email/android/openBanking), `externalId`, `accountId`, `date` AAAA-MM-DD, `type` income/expense, `amount` entero positivo CLP, `currency` CLP y `description`. Debe validar fechas reales, límites y permisos en servidor; el normalizador no sustituye esos controles.

Usar una restricción única de servidor `(user_id, provider, account_id, external_id)` en una futura cola separada, más huella heurística para alertas/cartolas. Los eventos entran como candidatos; nunca modificar el ledger completo desde webhooks. La app revisará y aprobará cada candidato antes de crear un movimiento. El contrato no se conecta aún a la interfaz actual.

## Correo

OAuth de mínimo alcance, consentimiento revocable, tokens cifrados en backend, validación de remitente y de notificaciones del proveedor. No pedir contraseña del correo. Guardar solo campos necesarios; evitar retener cuerpos de mensajes, cartolas o adjuntos. Configurar purga y revocación antes de habilitar. El correo transaccional de Auth es independiente de leer alertas de un buzón.

## Android nativo

Futuro proyecto Kotlin con almacenamiento protegido y SDK Auth. Un NotificationListenerService requiere concesión explícita del usuario en Ajustes; limitar paquetes de bancos permitidos, no registrar todo el teléfono y no solicitar SMS por defecto. Mostrar estado real de permisos y permitir apagarlo. Enviar candidatos al backend con el JWT del usuario, idempotencia y cola offline; nunca incluir service_role en el APK. La PWA actual no tiene esos permisos y no produce un APK.

## Open Banking

Seleccionar un proveedor que cubra las instituciones y consentimientos requeridos. No hay contrato comercial ni cobertura verificada. Secretos solo en backend, flujo de consentimiento oficial, validación criptográfica de webhooks, protección contra replay, revocación y conciliación de IDs. Implementar pruebas sandbox antes de activar. No pedir claves bancarias en MyCuteMoney.

## Criterio de habilitación

Contar con proveedor y consentimiento válidos, backend separado con RLS/propiedad verificadas, pruebas de idempotencia y revocación, revisión de costo y una interfaz que muestre errores reales. Hasta entonces todos los estados siguen “no conectado”.
