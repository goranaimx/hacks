# API v2 de HighLevel: lo que necesitas para operar una subcuenta

Usa la API cuando el MCP no alcanza (plantillas de correo, cambios masivos, Conversation AI, KB) o cuando necesitas un script repetible. Para llamadas desde Node usa `scripts/ghl-client.mjs`.

## Base

| Elemento | Valor |
|---|---|
| Base URL | `https://services.leadconnectorhq.com` |
| Auth | `Authorization: Bearer <PIT>` (PIT de la subcuenta) |
| Versión | Header `Version` obligatorio; el valor depende del módulo (tabla abajo) |
| Formato | `Accept: application/json`; `Content-Type: application/json` si hay cuerpo |
| User-Agent | **Obligatorio en clientes simples** (`curl` sin UA de navegador, `urllib`, scripts). Sin él, Cloudflare responde **403 "error code: 1010"** en HTML |
| Timeout | 10 s por petición; más que eso, aborta y reintenta |
| Spec oficial | https://marketplace.gohighlevel.com/docs · OpenAPI en https://github.com/GoHighLevel/highlevel-api-docs (`apps/*.json`) |

## Header `Version` por módulo

Confirmado en los OpenAPI oficiales (`apps/*.json`): cada endpoint acepta un solo valor.

| Módulo | Ruta | `Version` |
|---|---|---|
| Locations (tags, customFields, customValues) | `/locations/...` | `2021-07-28` |
| Companies | `/companies/...` | `2021-07-28` |
| Contacts | `/contacts/...` | `2021-07-28` |
| Opportunities | `/opportunities/...` | `2021-07-28` |
| Users | `/users/...` | `2021-07-28` |
| Workflows (solo GET) | `/workflows/` | `2021-07-28` |
| Forms, funnels, snapshots, medias | varios | `2021-07-28` |
| Emails (plantillas) | `/emails/...` | `2021-07-28` |
| Payments, social planner, objects, custom-fields v2 | varios | `2021-07-28` |
| **Calendars** | `/calendars/...` | `2021-04-15` |
| **Conversations** | `/conversations/...` | `2021-04-15` |
| **Conversation AI** | `/conversation-ai/...` | `2021-04-15` |
| **Knowledge Base** | `/knowledge-bases/...` | `2021-04-15` |
| **SaaS** | `/saas-api/...` | `2021-04-15` |

Versión equivocada = 4xx confuso. Si un endpoint nuevo no está en la tabla, búscalo en el spec antes de llamar.

## Límites y reintentos

- **Ráfaga:** 100 peticiones por 10 s por recurso (subcuenta).
- **Diario:** 200,000 por día por subcuenta, compartido entre todos sus PIT.
- Headers de respuesta: `X-RateLimit-Remaining`, `X-RateLimit-Max`, `X-RateLimit-Daily-Remaining` (los nombres varían entre versiones de la doc: **verificar**).
- Ritmo seguro para scripts: **~5 req/s** (200 ms entre llamadas).
- Reintenta **429 y 5xx** hasta 3 veces con espera creciente (1.5 s, 3 s, 4.5 s). No reintentes 4xx distintos de 429: son tu error.

## Paginación

### Contactos: `POST /contacts/search`

```json
{
  "locationId": "<TU_LOCATION_ID>",
  "pageLimit": 100,
  "filters": [{ "field": "tags", "operator": "contains", "value": "gmm" }],
  "sort": [{ "field": "dateAdded", "direction": "desc" }],
  "searchAfter": ["<valores del último contacto de la página anterior>"]
}
```

- La primera página va sin `searchAfter`. Cada contacto de la respuesta trae su propio `searchAfter`; usa el del **último** para pedir la siguiente.
- Para cuando la página venga vacía o con menos de `pageLimit`.
- Custom fields en filtros: `field: "customFields.<id>"`. En la respuesta de búsqueda el valor viene en **`fieldValueString`** (o `fieldValueNumber`, etc.); en `GET /contacts/{id}` viene en **`value`** dentro de `customFields[]`. No mezcles los dos al comparar.

### Oportunidades: `GET /opportunities/search`

Query: `location_id`, `pipeline_id`, `pipeline_stage_id`, `status`, `assigned_to`, `limit` (máx. 100), `startAfter`, `startAfterId`.

- Toma el cursor de la respuesta: `meta.startAfterId` y `meta.startAfter`. **Nunca lo derives de `createdAt`**: hay empates y saltas o repites registros.
- Para cuando no haya `meta.startAfterId`, la página venga vacía, o **el cursor se repita** (protección contra bucles infinitos).
- Ojo con los nombres: aquí los parámetros van en `snake_case` (`location_id`), en contactos en `camelCase` (`locationId`).

### Consistencia

La búsqueda (contactos y oportunidades) se indexa aparte: **tarda segundos** en reflejar una escritura. Para verificar lo que acabas de escribir usa `GET /contacts/{id}` o el eco de la propia respuesta, no la búsqueda.

## Contactos

| Operación | Endpoint | Notas |
|---|---|---|
| Crear | `POST /contacts/` | Falla si ya existe y la subcuenta no permite duplicados |
| Upsert | `POST /contacts/upsert` | Dedupe por correo/teléfono según ajustes de la subcuenta. **Puede ignorar `customFields`**: después haz `PUT` |
| Leer | `GET /contacts/{id}` | Requiere `contacts.readonly` (con solo `.write` da 401) |
| Actualizar | `PUT /contacts/{id}` | `customFields: [{ "id": "<fieldId>", "value": "..." }]`. **Verifica el eco** de la respuesta: si el campo vuelve vacío, no se guardó |
| Tags (sumar) | `POST /contacts/{id}/tags` `{ "tags": ["gmm"] }` | Suma sin borrar. No uses `PUT` con `tags` para agregar: **reemplaza** la lista |
| Tags (quitar) | `DELETE /contacts/{id}/tags` `{ "tags": [...] }` | |
| Nota | `POST /contacts/{id}/notes` `{ "body": "..." }` | Pon fecha y origen en el texto |
| Tarea | `POST /contacts/{id}/tasks` | `title`, `dueDate` ISO, `completed:false` |
| Duplicados | `GET /contacts/search/duplicate?locationId=&email=` o `&number=` | Antes de crear en scripts |
| Citas del contacto | `GET /contacts/{id}/appointments` | |

Patrón probado para alta con campos:
1. `POST /contacts/upsert` sin `tags` → guarda `contact.id`.
2. `PUT /contacts/{id}` con `customFields` → verifica el eco.
3. `POST /contacts/{id}/tags` → suma la etiqueta.
4. `POST /contacts/{id}/notes` → contexto (fuente, UTM, respuestas).
Reintenta 2–4 una vez si fallan; registra cuáles quedaron.

## Oportunidades

| Operación | Endpoint | Notas |
|---|---|---|
| Pipelines y etapas | `GET /opportunities/pipelines?locationId=` | Solo lectura. Crear o editar pipelines: **UI** |
| Crear | `POST /opportunities/` | `pipelineId`, `pipelineStageId`, `contactId`, `name`, `status:"open"`, `monetaryValue` |
| Upsert | `POST /opportunities/upsert` | Útil para no chocar con la regla de una por contacto |
| Mover etapa | `PUT /opportunities/{id}` `{ "pipelineStageId": "..." }` | |
| Estado | `PUT /opportunities/{id}/status` `{ "status": "won" }` | `open`, `won`, `lost`, `abandoned`. Status ≠ etapa |

Regla: **una oportunidad por contacto por pipeline**. Si ya existe, la API responde error `OPPORTUNITY_NO_DUPLICATE` (o similar): búscala y actualízala en lugar de crear.

## Calendarios

| Operación | Endpoint | Notas |
|---|---|---|
| Listar | `GET /calendars/?locationId=` | |
| Crear | `POST /calendars/` | Ver cuerpo abajo |
| Editar | `PUT /calendars/{id}` | No cambia el tipo de un calendario Personal |
| Horarios libres | `GET /calendars/{id}/free-slots?startDate=<epoch ms>&endDate=<epoch ms>&timezone=America/Mexico_City` | Respuesta: un objeto con **una clave por fecha** (`"2026-12-03": { "slots": [...] }`) más claves basura como `traceId`. Filtra claves con forma `AAAA-MM-DD` |
| Crear cita | `POST /calendars/events/appointments` | `calendarId`, `locationId`, `contactId`, `startTime`, `endTime`, `title`, `appointmentStatus:"confirmed"`, **`ignoreFreeSlotValidation:false`** (que GHL rechace si el hueco ya se ocupó) |
| Cancelar | `PUT /calendars/events/appointments/{eventId}` `{ "appointmentStatus": "cancelled" }` | |
| Notas de cita | `/calendars/appointments/{id}/notes` | |

Cuerpo mínimo de un calendario:

```json
{
  "locationId": "<TU_LOCATION_ID>",
  "name": "Asesoría de seguros",
  "calendarType": "event",
  "slotDuration": 30, "slotDurationUnit": "mins",
  "slotInterval": 30, "slotIntervalUnit": "mins",
  "slotBuffer": 15, "slotBufferUnit": "mins",
  "autoConfirm": true,
  "openHours": [
    { "daysOfTheWeek": [1], "hours": [{ "openHour": 10, "openMinute": 0, "closeHour": 19, "closeMinute": 0 }] },
    { "daysOfTheWeek": [2], "hours": [{ "openHour": 10, "openMinute": 0, "closeHour": 19, "closeMinute": 0 }] }
  ]
}
```

- **`openHours`: un bloque por día.** Varios días en un mismo `daysOfTheWeek` da **422**.
- `round_robin` y `personal` **exigen `teamMembers`** con `userId` (`GET /users/`). `event` no.
- Zona horaria: la de la subcuenta; confírmala en Settings → Business Profile.

## Custom fields y custom values

| Operación | Endpoint |
|---|---|
| Listar campos | `GET /locations/{loc}/customFields?model=contact` (o `opportunity`) |
| Crear campo | `POST /locations/{loc}/customFields` `{ name, dataType, model }` |
| Editar / borrar campo | `PUT` / `DELETE /locations/{loc}/customFields/{id}` |
| Listar / crear valores | `GET` / `POST /locations/{loc}/customValues` `{ name, value }` |
| Editar valor | `PUT /locations/{loc}/customValues/{id}` |

`dataType` útiles para seguros:

| dataType | Ejemplo |
|---|---|
| `SINGLE_OPTIONS` | Tipo de seguro: GMM, Vida, Autos, Retiro |
| `NUMERICAL` | Edad |
| `MONETORY` (así, con O) | Presupuesto mensual, suma asegurada |
| `DATE` | Vencimiento de póliza |
| `TEXT` | Aseguradora actual, número de póliza |

Opciones de un desplegable: el spec documenta `textBoxListOptions`; en la práctica también funcionó mandar `options: ["GMM", "Vida", "Autos", "Retiro"]`. **Verificar** con el eco de la respuesta. El `dataType` no cambia después de crear: borra y recrea (con OK, y confirmando antes que ningún contacto tenga el campo lleno).

Borrar un campo: solo con OK y después de `POST /contacts/search` con filtro `customFields.<id>` `exists` para comprobar que está vacío.

## Conversation AI y Knowledge Base (`Version: 2021-04-15`)

| Operación | Endpoint | Scope |
|---|---|---|
| Buscar agentes | `GET /conversation-ai/agents/search?locationId=` | `conversation-ai.readonly` |
| Leer agente (prompt completo, personalidad, objetivo) | `GET /conversation-ai/agents/{id}` | `conversation-ai.readonly` |
| Crear / editar agente | `POST /conversation-ai/agents`, `PUT /conversation-ai/agents/{id}` | `conversation-ai.write` |
| Acciones del agente | `/conversation-ai/agents/{id}/actions` | `conversation-ai.*` |
| Listar KB | `GET /knowledge-bases/?locationId=` | **verificar** |
| FAQs | `GET`/`POST /knowledge-bases/faqs` `{ locationId, knowledgeBaseId, question, answer }`; `PUT`/`DELETE /knowledge-bases/faqs/{id}` | **verificar** |
| Web crawler | `/knowledge-bases/crawler` | **verificar** |

Tablas, rich text y archivos de la KB: **solo UI**. Cambiar el modo a Auto-Pilot: solo con OK explícito del agente.

## Plantillas de correo

El MCP comunitario no las actualiza. Por API:

1. `GET /emails/builder?locationId=` → localiza la plantilla (`id`, `name`, `updatedBy`/`updatedById`, `previewUrl`).
2. Descarga el HTML **vivo** desde `previewUrl`. Parte de ese, no de una copia local: suelen diferir.
3. Edita y muestra el diff al agente. Espera su OK.
4. `POST /emails/builder/data`:

```json
{
  "locationId": "<TU_LOCATION_ID>",
  "templateId": "<ID_PLANTILLA>",
  "updatedBy": "<ID_USUARIO>",
  "dnd": { "elements": [], "attrs": {}, "templateSettings": {} },
  "html": "<html>...</html>",
  "editorType": "html"
}
```

- `updatedBy` es obligatorio: un id de usuario de la subcuenta (`GET /users/` o el `updatedById` de la plantilla).
- `editorType: "html"` convierte la plantilla en HTML puro: deja de editarse con arrastrar y soltar. Avísale al agente.
- Scope: `emails/builder.write`.

## Qué NO tiene escritura por API

Pipelines y etapas · workflows (solo `GET /workflows/` y meter/sacar contactos) · formularios, encuestas, funnels y páginas · conexiones de Meta (IG/FB) y WhatsApp · plantillas de WhatsApp · snapshots (solo lectura con token de agencia) · planes SaaS. Todo eso es UI.

## Patrón para cambios masivos

Cualquier cambio de más de 5 registros va en un script, no en llamadas sueltas:

1. **Dry-run por defecto.** Sin bandera, el script solo lee, calcula y muestra el plan: cuántos registros, cuáles, valor antes → después.
2. **`--aplicar`** para escribir, y solo después de que el agente vio el plan y dijo que sí.
3. **Idempotente.** Antes de escribir compara con el estado actual; si ya está como debe, sáltalo. Correrlo dos veces no duplica nada.
4. **Location bloqueado.** El cliente rechaza cualquier escritura cuyo `locationId` no sea el autorizado.
5. **Log JSONL** por llamada: `ts`, método, ruta, status, ms, intento. **Sin token, sin cuerpos**, enmascarando `token=` en la query.
6. **Ritmo** ~5 req/s y reintentos de 429/5xx.
7. **Verificación final:** relee una muestra con `GET` y reporta conteos.

Separa `planear()` (pura, testeable) de `aplicar()` (llamadas). Guarda el resultado (ids creados o cambiados) en un archivo de estado para poder revertir.
