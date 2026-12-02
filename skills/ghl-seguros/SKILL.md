---
name: ghl-seguros
description: Conocimiento técnico de HighLevel (GoHighLevel / GHL) para agentes de seguros en México - qué se puede hacer y por dónde (UI, API, MCP), Private Integrations y permisos, conexión por MCP, API v2, operación por navegador con Claude in Chrome, estructura de cuenta para seguros (pipeline, etiquetas, campos, valores), recetas de workflows (leads, citas, no-show, cotización, póliza, renovación, referidos), Conversation AI y Knowledge Base con prompt calificador de seguros, Instagram y WhatsApp con reglas de Meta, correos, equipos y reparto de leads, webhooks y Meta Conversions API, auditoría y errores conocidos. Úsala siempre que trabajes en una cuenta de HighLevel de un agente de seguros, aunque no digan «skill».
---

# HighLevel para agentes de seguros

Base de conocimiento para operar la cuenta de HighLevel de un agente de seguros. La usa el agente
`ghl-tecnico-seguros`, pero sirve a cualquier Claude que trabaje en una cuenta así.

**Cómo usarla:** lee solo la referencia de la tarea. No las cargues todas.

## Mapa

| Archivo | Para qué |
|---|---|
| `references/capacidades.md` | Qué hace HighLevel por módulo y por dónde se hace: UI, API, MCP o no se puede |
| `references/private-integrations.md` | Tokens de Private Integration: crear, permisos por caso, errores 401/403, seguridad, cómo explicárselo al agente |
| `references/mcp.md` | Conectar Claude Code a la cuenta por MCP, guardarraíles de permisos |
| `references/api.md` | API v2: headers, límites, paginación, endpoints útiles, cambios masivos seguros |
| `references/navegador.md` | Operar HighLevel con Claude in Chrome o Edge: verificación, iframes, constructor de workflows |
| `references/plantilla-seguros.md` | Estructura recomendada: pipeline, etiquetas, campos, valores, calendario, formulario, score |
| `references/workflows-seguros.md` | Recetas de automatizaciones de seguros, trigger por trigger |
| `references/ciclo-de-cita.md` | De la cita agendada a la venta: confirmación, recordatorios, asistencia, no-show |
| `references/calendarios-formularios.md` | Tipos de calendario, round robin, campos ocultos, widget embebido |
| `references/conversation-ai.md` | Bot de IA y Knowledge Base: configuración, reglas del prompt, pruebas, mantenimiento |
| `references/bot-seguros-prompt.md` | Prompt calificador de seguros listo para adaptar, FAQs y casos de traspaso |
| `references/meta-ig-whatsapp.md` | Instagram, Facebook y WhatsApp: conexión, comentario → DM, ventana de 24 h, plantillas |
| `references/correos.md` | Correo: HTML, dominio, SPF/DKIM/DMARC, plantillas por API |
| `references/equipos.md` | Usuarios y permisos, reparto de leads, dueños, referidos |
| `references/webhooks-y-meta-capi.md` | Avanzado: webhooks a un sitio propio y Meta Conversions API |
| `references/auditoria.md` | Cómo revisar una cuenta y entregar hallazgos priorizados |
| `references/gotchas.md` | Errores conocidos: síntoma, causa y arreglo |
| `contenido/` | Textos listos para pegar: bot, palabras clave de IG, plantillas de WhatsApp, correos |
| `plantillas/` | `.mcp.json` y `settings` de ejemplo (sin tokens) |
| `scripts/ghl-client.mjs` | Cliente HTTP para la API con candados (solo su cuenta, reintentos, log sin token) |

## Principios

1. **Lee antes de escribir.** Inventario primero, cambios después.
2. **Verifica la cuenta** (Location ID + nombre) antes de cualquier cambio.
3. **API/MCP cuando hay endpoint; navegador cuando no.** `capacidades.md` dice cuál.
4. **Todo nuevo nace en Draft.** Publicar, enviar, borrar y cambios masivos esperan el «sí» del agente.
5. **Prueba con un contacto propio** y revisa los logs.
6. **HighLevel cambia seguido.** Lo marcado «verificar» se confirma en la UI antes de darlo por hecho.
7. **Sin datos personales fuera de HighLevel** y sin tokens en el chat ni en repositorios.

## Variables que más se usan

- `{{contact.first_name}}`, `{{contact.phone}}`, `{{contact.email}}`, `{{contact.<campo>}}`: datos del contacto.
- `{{custom_values.<valor>}}`: datos de la cuenta (nombre del agente, links de agenda y cotizador).
- `{{appointment.start_time}}`, `{{appointment.only_start_date}}`, `{{appointment.only_start_time}}`,
  `{{appointment.reschedule_link}}`, `{{appointment.meeting_location}}`: solo en workflows disparados por cita.
- `{{unsubscribe_link}}`: obligatorio en correos de marketing.
