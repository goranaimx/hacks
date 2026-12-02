# Capacidades de GHL por módulo y por dónde se hace cada cosa

Antes de prometerle algo al agente de seguros, revisa esta tabla: hay cosas que **solo** se hacen en la UI y ningún token ni MCP lo resuelve.

## Leyenda

| Vía | Qué significa |
|---|---|
| **UI** | En el navegador, dentro de la subcuenta (app.gohighlevel.com o el dominio marca blanca de su agencia). Lo hace el agente o tú con la extensión de navegador |
| **API** | API v2 (`https://services.leadconnectorhq.com`) con el PIT de la subcuenta. Ver `api.md` |
| **MCP** | Herramientas `mcp__gohighlevel__*` (servidor comunitario) o el MCP oficial de HighLevel. Ver `mcp.md` |
| **No** | No existe por ninguna vía; hay que pedirlo a la agencia o rodearlo |

Regla general: **la API y el MCP leen casi todo, pero escriben poco de la configuración**. Datos (contactos, oportunidades, citas, notas, tags) sí se escriben; estructura (pipelines, workflows, formularios, conexiones) casi siempre es UI.

## Tabla por módulo

### Contactos

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Buscar, leer, filtrar | Sí | Sí (`POST /contacts/search`) | Sí (`search_contacts`, `get_contact`) | La búsqueda tarda unos segundos en reflejar escrituras |
| Crear / actualizar / upsert | Sí | Sí | Sí | El upsert puede ignorar custom fields: actualízalos después con `PUT` |
| Agregar / quitar tags | Sí | Sí (`POST/DELETE /contacts/{id}/tags`) | Sí | El POST suma, no reemplaza |
| Notas y tareas | Sí | Sí | Sí | |
| Duplicados | Sí (Settings → Allow duplicate contact) | Sí (`GET /contacts/search/duplicate`) | Sí (`get_duplicate_contact`) | |
| Fusionar duplicados | Sí | **verificar** | No | Hazlo en la UI |
| Borrar | Sí | Sí | Sí | Pide OK; en modo operador está bloqueado |
| Importar CSV | Sí | No (directo) | No | Importa en UI; luego valida por API |
| Smart Lists (vistas guardadas) | Sí | No | No | |

### Oportunidades y pipelines

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Leer pipelines y etapas | Sí | Sí (`GET /opportunities/pipelines`) | Sí (`get_pipelines`) | Usa IDs de etapa, no nombres |
| **Crear o editar pipelines / etapas** | Sí | **No** | **No** | Settings → Opportunities & Pipelines |
| Crear / mover / cambiar estado de una oportunidad | Sí | Sí | Sí | Una por contacto por pipeline |
| Cambiar valor (`monetaryValue`) | Sí | Sí | Sí | |
| Motivos de pérdida | Sí | Lectura | Lectura | |

### Calendarios y citas

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Crear / editar calendario | Sí | Sí (`POST/PUT /calendars/`) | Sí | `openHours` un bloque por día |
| Cambiar el **tipo** de calendario | Parcial | **No** | **No** | Un calendario Personal no cambia de tipo; crea otro |
| Horarios libres | Sí | Sí (`GET /calendars/{id}/free-slots`) | Sí (`get_free_slots`) | Epoch ms + timezone |
| Crear / reagendar / cancelar cita | Sí | Sí | Sí | |
| Notificaciones del calendario | Sí | Sí (`/calendars/{id}/notifications`) | Sí | |
| Conectar Google/Outlook del usuario | Sí | No | No | OAuth del usuario en su perfil |
| Formulario y widget del calendario (diseño) | Sí | Parcial | Parcial | Diseño fino: UI |

### Conversaciones (bandeja)

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Leer conversaciones y mensajes | Sí | Sí | Sí | |
| Enviar SMS / correo / WhatsApp / IG / FB | Sí | Sí (`POST /conversations/messages`) | Sí | **Siempre con OK del agente**, uno por uno |
| Marcar leído, estado | Sí | Sí | Sí | |
| Snippets (respuestas rápidas) | Sí | No | No | No son plantillas de WhatsApp |
| Grabaciones y transcripciones de llamadas | Sí | Lectura | Lectura | |

### Workflows (automatizaciones)

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Listar workflows | Sí | Sí (`GET /workflows/`) | Sí (`ghl_get_workflows`) | Solo nombre, id y estado |
| **Crear / editar / publicar** | Sí | **No** | **No** | Solo en el builder |
| Meter / sacar un contacto | Sí | Sí | Sí | Bloqueado en modo operador; pide OK |
| Ver historial de ejecución | Sí (Execution Logs, Enrollment History) | No | No | |

### Formularios, encuestas y funnels / sitios

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Crear / editar formularios, encuestas, funnels, páginas | Sí | **No** | **No** | |
| Leer formularios y envíos | Sí | Sí (`GET /forms/`, `/forms/submissions`) | Sí (encuestas) | |
| Listar funnels y páginas | Sí | Lectura | No | |
| Redirecciones de dominio | Sí | Sí (`/funnels/lookup/redirect`) | No | |

### Conversation AI y Knowledge Base

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Leer el agente (prompt completo, acciones) | Sí | Sí (`GET /conversation-ai/agents/{id}`) | Oficial sí; comunitario **verificar** | Scope `conversation-ai.readonly` |
| Crear / editar agente, acciones, follow-ups | Sí | Sí (`conversation-ai.write`) | Oficial sí | Modo Auto-Pilot solo con OK explícito |
| Probar el bot (Bot Tester) | Sí | No | No | |
| KB: FAQs | Sí | Sí (`POST /knowledge-bases/faqs`) | Oficial sí | Máx. ~15 KB por subcuenta (**verificar**) |
| KB: web crawler | Sí | Sí (`/knowledge-bases/crawler`) | Oficial sí | |
| KB: tablas, rich text, archivos | Sí | **No** | **No** | Solo UI |

### Email marketing

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Listar plantillas | Sí | Sí (`GET /emails/builder`) | Sí | |
| Crear plantilla | Sí | Sí | Sí | |
| **Actualizar HTML de plantilla** | Sí | Sí (`POST /emails/builder/data`) | **No** en el comunitario (falta `updatedBy`) | Ver `api.md` |
| Campañas / bulk email | Sí | Lectura | Lectura | Envíos masivos: siempre UI y con OK |
| Dominio de envío (SPF/DKIM) | Sí | No | No | |

### WhatsApp

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Conectar número (Embedded Signup de Meta) | Sí | **No** | **No** | Lo hace una persona en el navegador |
| Crear plantillas para aprobación de Meta | Sí | **No** (**verificar**) | No | Settings → WhatsApp → Templates |
| Enviar mensaje dentro de la ventana de 24 h | Sí | Sí | Sí | Fuera de la ventana solo plantilla aprobada |

### Instagram y Facebook

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Conectar página / IG profesional | Sí | **No** | **No** | OAuth de Meta con persona |
| Leer y contestar DMs | Sí | Sí | Sí | |
| Mapear formularios de Lead Ads | Sí | No | No | Settings → Integrations → Facebook Forms |
| Social Planner (programar posts) | Sí | Sí (`socialplanner/*`) | Sí | Publicar requiere OK |

### Reputación (reseñas)

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Conectar Google Business Profile | Sí | No | No | |
| Pedir reseña (review request) | Sí | Vía workflow | No | |
| Responder reseña | Sí | Sí (`POST /conversations/messages/review-reply`, **verificar**) | No | Con OK |

### Pagos

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Conectar Stripe / proveedor | Sí | No | No | |
| Leer transacciones, órdenes, suscripciones | Sí | Sí | Sí | |
| Facturas, links de pago, productos | Sí | Sí | Sí | Enviar factura o cobrar: siempre con OK |

### Usuarios (equipo)

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Listar usuarios | Sí | Sí (`GET /users/`) | **verificar** | Útil para `assignedTo` y `updatedBy` |
| Crear / editar / borrar usuario y permisos | Sí | Sí (`users.write`) | No | Mejor en UI; afecta acceso y facturación |

### Custom fields, custom values y tags

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Custom fields (contacto, oportunidad) | Sí | Sí (`/locations/{id}/customFields`) | Sí | `dataType` fijo al crear |
| Carpetas de custom fields | Sí | Sí (`custom-fields` v2) | Sí | |
| Custom values (de la cuenta) | Sí | Sí (`/locations/{id}/customValues`) | Sí | Settings → Custom Values |
| Tags de la cuenta | Sí | Sí (`/locations/{id}/tags`) | Sí | Borrar tag: pide OK |

### Snapshots

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Crear snapshot | Agencia, UI | **No** | **No** | |
| Listar / ver estado de carga | Agencia | Lectura (token de agencia) | No | |
| Cargar snapshot en subcuenta / push updates | Agencia, UI | **No** | **No** | Lo hace la agencia |

### Reporting y Audit Log

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Dashboards y reportes (ads, llamadas, citas) | Sí | **No** directo | No | Arma el reporte con datos crudos por API |
| Audit Log | Sí (Settings → Audit Logs, exporta CSV) | **No** (**verificar**) | No | Horas en UTC; lee etapas por ID |

### Ajustes de la subcuenta

| Acción | UI | API | MCP | Notas |
|---|---|---|---|---|
| Perfil del negocio (nombre, zona horaria, dirección) | Sí | Sí (`PUT /locations/{id}`, requiere token de agencia **verificar**) | Sí | |
| Crear el PIT (Private Integration) | Sí | **No** | **No** | Ver `private-integrations.md` |
| Teléfono (LC Phone), dominios, marca blanca | Sí / agencia | No | No | |
| Planes SaaS, rebilling | Agencia | Parcial | No | No los toques desde la subcuenta |

## Qué NO tiene escritura por API (memorízalo)

- Pipelines y etapas.
- Workflows (crear, editar, publicar). Solo se lista y se mete o saca gente.
- Formularios, encuestas, funnels y páginas.
- Conexiones de Meta (IG/FB), WhatsApp, Google Business, Stripe.
- Plantillas de WhatsApp para Meta (**verificar** en cada versión de la API).
- Snapshots y planes SaaS.
- Tablas, rich text y archivos de la Knowledge Base.

Cuando algo cae aquí, dale al agente una **guía paso a paso para la UI** (ruta del menú, qué botón, cómo verificar) o hazlo tú en su navegador si tienes herramientas de navegador y su permiso.

## Cómo decidir la vía

1. ¿Es leer? → MCP o API (lo que esté conectado).
2. ¿Es escribir **datos** de 1 a 5 registros? → MCP, mostrando antes el cambio.
3. ¿Es escribir datos de más de 5 registros? → script por API con dry-run (ver `api.md`).
4. ¿Es **estructura** (pipeline, workflow, formulario, conexión)? → UI.
5. ¿Manda algo a un cliente final o gasta dinero? → OK explícito del agente, siempre.
