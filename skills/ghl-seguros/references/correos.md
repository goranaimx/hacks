# Correo en HighLevel

Cómo armar, enviar y mantener los correos de la cuenta sin caer en spam. Textos de las 10
secuencias de seguros: `contenido/correos-secuencias.md`.

## 1. Dónde vive un correo

| Lugar | Uso | Ojo |
|---|---|---|
| Marketing › Emails › Templates | Plantillas reutilizables | Un workflow puede usar la plantilla **o tener su propia copia** del HTML |
| Acción «Send Email» de un workflow | Correos automáticos | Si se pegó el HTML ahí, editar la plantilla no lo cambia |
| Campaigns / Email marketing | Envíos masivos | Pide «sí» explícito del agente antes de mandar |

**Antes de editar un correo:** abre cada workflow que lo manda y revisa si usa la plantilla o una
copia. Cambia todos los lugares, o mejor, apunta todos a la plantilla.

## 2. Pegar HTML

1. En «Send Email» o en la plantilla, usa el **editor de código / HTML**, no el constructor
   visual: el visual reescribe estilos.
2. **Estilos en línea** en cada elemento (`style="..."`). Nada de `<style>` dependiente de clases.
3. Sin `@import`, sin fuentes web externas, sin JavaScript.
4. Sin imágenes pesadas; mejor ninguna. Una imagen grande sola es señal de spam.
5. Ancho máx. 600 px, una columna, botón con `<a>` y estilos en línea.
6. Llena el campo **Plain Text** con la versión en texto.
7. Envía una prueba a Gmail y Outlook y revisa en el celular.

## 3. Asuntos y contenido

| Regla | Ejemplo |
|---|---|
| Asunto corto (≤50 caracteres) | «Tu asesoría quedó agendada» |
| Sin palabras gatillo | gratis, urgente, garantizado, oferta, 100 %, gana |
| Sin MAYÚSCULAS ni «!!!» | — |
| Sin emojis en asuntos de trámites | Un emoji, si acaso, en cumpleaños |
| Preheader que complete el asunto | «30 minutos para revisar tus opciones» |
| Una sola llamada a la acción | Agendar, reagendar o responder |

**Merge fields útiles:**

| Campo | Uso |
|---|---|
| `{{contact.first_name}}` | Saludo |
| `{{custom_values.nombre_agente}}` | Firma y remitente |
| `{{appointment.only_start_date}}` / `{{appointment.only_start_time}}` | Solo en workflows disparados por cita |
| `{{appointment.reschedule_link}}` / `{{appointment.cancellation_link}}` | Reagendar o cancelar |
| `{{appointment.meeting_location}}` | Enlace de videollamada |
| `{{unsubscribe_link}}` | **Obligatorio** en correos de marketing |

Fuera de un workflow de cita, los campos `{{appointment.*}}` llegan vacíos. Revisa que ningún
`{{…}}` llegue literal o vacío en la prueba.

**Pie mínimo:** nombre del agente, «Agente de seguros», cédula si la quiere mostrar, medio de
contacto y `{{unsubscribe_link}}`. Para correos de marketing, identificación del remitente y baja
(requisito de buenas prácticas y de la LFPDPPP; el aviso de privacidad lo define el agente).

## 4. Dominio de envío

Ruta: Settings › Email Services › **Domain Configuration** (verificar ruta en la cuenta).

1. Usa un **subdominio dedicado** (`correo.<dominio-del-agente>` o similar), no el dominio raíz
   ni un Gmail.
2. Agrega en el DNS los registros que da HighLevel:
   - **SPF** (TXT): autoriza al servidor de envío.
   - **DKIM** (TXT/CNAME): firma los correos.
   - **DMARC** (TXT en `_dmarc`): empieza con `p=none` y un correo para reportes; endurece después.
3. Verifica en HighLevel que los tres estén en verde.
4. Remitente: nombre del agente y una dirección del subdominio.

**SPF/DKIM/DMARC mal puestos son la causa #1 de que un correo bien armado caiga en spam.**

**Calentar el dominio:** no mandes cientos el primer día. Empieza con los correos de trámite
(confirmaciones, recordatorios) y sube el volumen de marketing poco a poco durante 2–4 semanas.
Envía primero a los contactos más activos. Vigila rebotes y quejas en los reportes.

## 5. Plantillas por API

- El conector MCP de GHL **falla al actualizar plantillas de correo** (no manda `updatedBy`).
- Lo que funciona: `POST /emails/builder/data` con:

```json
{
  "locationId": "<location>",
  "templateId": "<id de la plantilla>",
  "updatedBy": "<id del usuario que edita>",
  "dnd": {},
  "html": "<html completo>",
  "editorType": "html"
}
```

- `updatedBy` sale de la lista de plantillas (`updatedById`) o del usuario del token (verificar).
- **Parte siempre del HTML vivo** (el `previewUrl` de la plantilla o un GET), no de un archivo
  local: suelen diferir.
- Respalda el HTML vivo antes de reemplazarlo.
- Es un cambio en producción: pide el «sí» del agente.

## 6. Correos disparados por Inbound Webhook

Cuando el workflow arranca con un **Inbound Webhook** (formulario externo, pasarela de pago), el
contacto puede no estar cargado todavía. Usa los datos del payload:

```
Hola {{inboundWebhookRequest.nombre}},
```

El nombre del campo es el del JSON que llega (`customer_name`, `email`, etc.). Revisa el payload
de prueba en el trigger antes de escribir el correo. Lo más limpio: primero «Create/Update
Contact» con esos datos y después usa `{{contact.*}}`.

## 7. Checklist antes de activar

- [ ] HTML en editor de código, estilos en línea, sin `@import` ni imágenes pesadas.
- [ ] Plain Text lleno.
- [ ] Asunto corto sin palabras gatillo; preheader.
- [ ] Ningún `{{…}}` literal o vacío en la prueba.
- [ ] `{{unsubscribe_link}}` en marketing; `{{appointment.reschedule_link}}` en citas.
- [ ] SPF, DKIM y DMARC en verde.
- [ ] Workflows revisados: ninguno con una copia vieja del HTML.
- [ ] Prueba en Gmail y Outlook, escritorio y celular.
- [ ] «Sí» del agente antes de publicar o enviar.

## 8. Problemas comunes

| Síntoma | Causa probable | Arreglo |
|---|---|---|
| Cae en spam | SPF/DKIM/DMARC, dominio frío, palabras gatillo | §4, calentar, reescribir asunto |
| Se ve roto en Outlook | Estilos en `<style>` o CSS moderno | Estilos en línea y tablas |
| Llega «Hola ,» | Contacto sin nombre o campo equivocado | Fallback en el texto o `inboundWebhookRequest.*` |
| El cambio no se ve | El workflow tiene su propia copia | Editar en el workflow o apuntarlo a la plantilla |
| Fecha vacía | Correo fuera de un workflow de cita | Mover al workflow de la cita |
| No sale ningún correo | Dominio sin verificar o contacto con DND de correo | Revisar Email Services y DND del contacto |
