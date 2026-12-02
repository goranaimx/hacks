# Errores conocidos de GHL: síntoma → causa → arreglo

Revisa esta lista antes de diagnosticar desde cero. Están agrupados por área.

## Autenticación y conexión

| Síntoma | Causa | Arreglo |
|---|---|---|
| 401 en un `GET` aunque el token "funciona" para escribir | El PIT tiene `contacts.write` pero no `contacts.readonly` (cada lectura pide su `.readonly`) | Agrega el scope de lectura en Settings → Private Integrations. El token no cambia |
| 403 con JSON de GHL | Token de otra subcuenta o sin acceso a ese `locationId` | Confirma el Location ID con el agente. **No busques otro token** en la máquina |
| 403 con HTML "error code: 1010" | Cloudflare bloquea clientes sin `User-Agent` | Agrega un `User-Agent` descriptivo |
| Las herramientas `mcp__gohighlevel__*` no existen | `enabledMcpServers` en vez de `enabledMcpjsonServers`, o no se reinició Claude Code | Corrige la clave y reinicia en esa carpeta |
| El MCP escribe en otra cuenta | Hay más de un servidor GHL conectado, o el `.mcp.json` es de otra carpeta | `get_location` / `list_locations` al inicio de cada sesión y confirmar el nombre |
| El PIT de agencia no puede crear tags ni campos en la subcuenta | Esos endpoints exigen token de subcuenta | Crea un PIT dentro de la subcuenta |
| 4xx raro en un endpoint que existe | Header `Version` equivocado para ese módulo | Calendarios, conversaciones, Conversation AI y KB: `2021-04-15`; casi todo lo demás `2021-07-28` |

## Contactos y campos

| Síntoma | Causa | Arreglo |
|---|---|---|
| El upsert pone el tag pero los custom fields quedan vacíos | El upsert ignora `customFields` en algunos casos | Después del upsert, `PUT /contacts/{id}` con `customFields:[{id, value}]` y revisa el eco |
| Tu ruta o script responde "ok" pero el campo no se guardó | Un 200 de GHL no prueba que guardó cada campo | Verifica el eco del `PUT` o relee con `GET /contacts/{id}`. Registra campo por campo |
| Agregaste un tag y desaparecieron los demás | Usaste `PUT /contacts/{id}` con `tags`, que reemplaza | Usa `POST /contacts/{id}/tags`, que suma |
| Lo que escribiste no aparece en la búsqueda | El índice de búsqueda tarda segundos | Verifica con `GET` por id; reintenta la búsqueda después |
| Comparas custom fields y nunca coinciden | Búsqueda devuelve `fieldValueString`; `GET` devuelve `value` | Normaliza según el endpoint |
| Se crean contactos duplicados | La subcuenta permite duplicados o el dedupe es por otro campo | `GET /contacts/search/duplicate` antes de crear; revisa Settings → Allow duplicate contact |
| Teléfono no se guarda o no se encuentra | Formato distinto de E.164 | Normaliza a `+52` + 10 dígitos antes de mandar |
| No puedes cambiar el tipo de un custom field | `dataType` es fijo al crear | Crea uno nuevo, migra valores, borra el viejo (con OK) |
| `MONETARY` da error | El valor correcto es `MONETORY` | Úsalo así |

## Mensajes, custom values y merge fields

| Síntoma | Causa | Arreglo |
|---|---|---|
| El mensaje sale con el nombre del agente donde iba el del cliente (o vacío) | Confundiste `{{custom_values.x}}` (de la **cuenta**: nombre del agente, link de agenda) con `{{contact.x}}` (del **contacto**) | Datos del cliente → `contact.*`; datos del agente/negocio → `custom_values.*` |
| `{{appointment.start_time}}` sale vacío | Los merge fields de cita solo se llenan en workflows disparados por una cita | Usa el disparador "Appointment status" / "Customer booked appointment"; en otros, no uses `appointment.*` |
| "Mandé la plantilla de WhatsApp y Meta la rechazó / no aparece" | Los **snippets** de Conversaciones no son plantillas aprobadas por Meta | Fuera de la ventana de 24 h solo sirven plantillas creadas en Settings → WhatsApp → Templates y aprobadas |
| Los workflows nuevos de un agente salen con datos de otro | El snapshot copió los **valores actuales** de custom values | Antes de crear el snapshot pon placeholders (`[Tu nombre]`); después de cargarlo, llena los valores del agente nuevo |
| Tras cargar el snapshot no hay IG ni WhatsApp | El snapshot **no** copia conexiones (Meta, WhatsApp, Google, Stripe) | Reconéctalas en la subcuenta nueva por UI |
| Workflows publicados del snapshot marcan error | Dependen de canales que aún no se conectan | Deja en Draft hasta conectar canales; luego prueba y publica |

## Calendarios

| Síntoma | Causa | Arreglo |
|---|---|---|
| 422 al crear calendario | `openHours` con varios días en un mismo bloque | Un objeto por día en `openHours` |
| 422 "teamMembers" | `round_robin` y `personal` exigen `teamMembers` con `userId` | Usa `event` o agrega un usuario real |
| No puedes convertir un calendario Personal en Round Robin | El tipo no se cambia | Crea uno nuevo del tipo correcto, cambia links y workflows, archiva el viejo |
| El link de calendario con `?event_id=...` da 404 | `event_id` es un parámetro reservado de la URL del calendario | Usa otro nombre (`meta_event_id`, `eid`) |
| `free-slots` trae claves raras | La respuesta mezcla fechas con `traceId` y otras | Filtra claves `AAAA-MM-DD` |
| Horarios corridos una o varias horas | Zona horaria del calendario, de la subcuenta y la de `free-slots` no coinciden | Usa `America/Mexico_City` (o la del agente) en los tres |
| La cita se crea encima de otra | `ignoreFreeSlotValidation: true` | Déjalo en `false` |

## Pipelines y oportunidades

| Síntoma | Causa | Arreglo |
|---|---|---|
| Error `OPPORTUNITY_NO_DUPLICATE` | Ya hay una oportunidad de ese contacto en ese pipeline | Búscala y actualízala, o usa `POST /opportunities/upsert` |
| La tarjeta "desapareció" del kanban | Pasó a `won` o `lost`: status ≠ etapa; el kanban filtra por abiertas | Filtra por status en la vista, o regresa a `open` si fue error |
| "Tengo una etapa Venta pero el reporte de ganadas sale en cero" | Moviste de etapa sin cambiar status | Mueve a la etapa **y** marca `won` (o automatízalo con workflow) |
| Las oportunidades quedan asignadas a otra persona | Dueño del contacto ≠ dueño de la oportunidad | Asigna los dos (`assignedTo` en cada uno) o usa la acción de workflow correcta |
| No puedes crear pipeline por API | No existe endpoint de escritura | UI: Settings → Opportunities & Pipelines. La etapa anterior debe tener nombre para agregar otra |
| La paginación nunca termina | Derivaste el cursor de `createdAt` | Usa `meta.startAfterId`/`meta.startAfter` y corta si se repite |

## Workflows

| Síntoma | Causa | Arreglo |
|---|---|---|
| "Guardé" pero el cambio no está | **Save action** / **Save trigger** solo guardan el nodo | Siempre **Save** arriba a la derecha al terminar |
| No puedes editar un **Weighted Split** (reparto por %) | Ya entraron contactos por él | Borra el nodo y recréalo con los % nuevos; guarda |
| Alerta naranja en el disparador | Un formulario archivado sigue seleccionado en "Form is" | Quítalo del filtro y guarda |
| Borraste un If/Else y se fueron acciones | Borrar un If/Else borra sus ramas | Copia o duplica el workflow antes de cambios grandes |
| Un filtro por UTM o nombre de anuncio dejó de disparar | Renombraron el conjunto de anuncios / anuncio en Meta | No renombres en Meta; si cambia lo que describe, anótalo. O filtra por un valor estable |
| Duplicaste un workflow y los nombres internos confunden | Nodos y ramas conservan el nombre del original | Renombra nodos y ramas también |
| El contacto no entra al workflow | "Allow re-entry" apagado o filtro del disparador | Revisa Enrollment History y Settings del workflow |
| Pruebas mandan mensajes a clientes reales | Probaste con un contacto real | Usa **Test Workflow** con un contacto de prueba del agente |

## Conversation AI y KB

| Síntoma | Causa | Arreglo |
|---|---|---|
| El bot contesta en un hilo donde ya contestó el agente | Modo/ajustes de pausa tras respuesta humana | Revisa en el agente el tiempo de pausa tras respuesta manual (y avisa al agente que contestar a mano pausa al bot) |
| No puedes subir tablas o PDFs a la KB por API | Solo FAQs y crawler tienen endpoint | Tablas, rich text y archivos: UI |
| El bot "inventa" coberturas o precios | Prompt sin límites o KB incompleta | Instrucción explícita de no cotizar ni prometer coberturas; pasar a humano |

## Auditoría y reportes

| Síntoma | Causa | Arreglo |
|---|---|---|
| Las horas del Audit Log no cuadran | El export viene en **UTC** | Convierte a la zona del agente (México centro: UTC-6) |
| Un renombre de etapa parece un movimiento | Leíste etapas por nombre | Lee por **id de etapa** en el CSV crudo |
| No ves montos ni valor anterior en el Audit Log | No los guarda | Reconstruye con notas y con la API de oportunidades |

## WhatsApp, Instagram y correo

| Síntoma | Causa | Arreglo |
|---|---|---|
| Mensaje de WhatsApp falla "fuera de la ventana" | Pasaron más de 24 h desde el último mensaje del cliente | Solo una plantilla aprobada por Meta reabre la conversación |
| No se puede conectar el número de WhatsApp | El número sigue activo en la app de WhatsApp | Usar un número que no esté en la app, o migrarlo primero |
| La plantilla de WhatsApp sigue "en revisión" | Meta tarda de minutos a 24 h | Espera; no armes workflows que dependan de ella hasta que esté aprobada |
| Los DMs de Instagram no llegan a Conversaciones | Falta "Permitir acceso a mensajes" (herramientas conectadas) en la app de IG, o la página no es la ligada al IG profesional | Actívalo en IG y reconecta en Settings → Integrations |
| Correos llegan a spam o no salen | Dominio de envío sin SPF/DKIM/DMARC | Configura el dominio dedicado en Settings → Email Services |
| Editaste la plantilla de correo por API y ya no se puede arrastrar y soltar | `editorType: "html"` la vuelve HTML puro | Avísalo antes; si el agente prefiere el editor visual, cambia en la UI |
| `update_email_template` del MCP da 422 | No manda `updatedBy` | `POST /emails/builder/data` con `updatedBy` (ver `api.md`) |

## Formularios y Lead Ads

| Síntoma | Causa | Arreglo |
|---|---|---|
| Lead de Facebook entra sin respuestas en los campos | El formulario de Meta no está mapeado | Settings → Integrations → Facebook Forms → Map Fields; si creaste el campo con la página abierta, recarga |
| Un formulario nuevo no aparece en el disparador | No se ha recargado el selector o el formulario aún no recibe leads | Recarga; agrega un formulario a la vez y verifica el chip |
| Todos los leads de prueba de Meta se juntan en un contacto | Las herramientas de prueba usan el mismo correo | Normal; borra el contacto de prueba al terminar (con OK) |

## Cómo diagnosticar algo que no está en la lista

1. **Reproduce con una sola llamada** de lectura y guarda status y extracto del error (sin token).
2. **Clasifica el código:** 401 scopes · 403 subcuenta o Cloudflare · 404 ruta o id · 422 cuerpo · 429 ritmo · 5xx reintenta.
3. **Revisa el header `Version`** del módulo.
4. **Compara con el spec oficial** del endpoint (campos obligatorios, enums).
5. **Prueba en la UI** lo mismo: si en la UI tampoco se puede, no es tu código.
6. Si no lo resuelves, deja al agente un resumen con lo probado y la ruta de UI para hacerlo a mano.

## Regla de oro de verificación

Después de cualquier escritura importante, **relee por id** y compara campo por campo. Un "ok" de tu código, del MCP o de un 200 no prueba que GHL guardó lo que querías.
