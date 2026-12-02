# Auditoría de una cuenta (solo lectura)

Cómo revisar la subcuenta de un agente de seguros sin cambiar nada y entregar hallazgos priorizados. Se hace con el
MCP/API de GHL (si está conectado) y con el navegador para lo que la API no expone (bot, editor de workflows,
plantillas de WhatsApp).

**Regla:** en una auditoría no se envía, publica, mueve, etiqueta ni borra nada. Si encuentras algo urgente (un lead
caliente sin respuesta, un workflow mandando mensajes rotos), lo reportas primero y propones la acción.

## 1. Alcance y periodo

1. Verifica la subcuenta (ID en la URL o `get_location` + nombre).
2. Define el periodo (p. ej. últimos 30 días) y la zona horaria. Anota que los exports y la API suelen venir en UTC.
3. Pregunta qué embudo está vivo hoy (anuncio → formulario, IG → DM, WhatsApp, referidos) para no auditar lo
   histórico como si fuera actual.

## 2. Qué revisar

| Área | Qué buscar | Cómo |
|---|---|---|
| Bandeja | Conversaciones con mensajes sin leer, leads que preguntaron precio sin respuesta humana | `search_conversations` (status all) → sumar `unreadCount`; leer las más recientes |
| Workflows | Publicados vs Draft, versión y fecha de última edición | Lista de workflows (API o pantalla) |
| Duplicados | Dos o más workflows **publicados** con el mismo trigger (mismo calendario, mismo formulario, misma etiqueta) | Abrir triggers; síntoma: dos confirmaciones en el mismo segundo |
| Pipeline | Oportunidades que faltan vs contactos nuevos y vs citas | Contar contactos nuevos, citas y oportunidades del periodo; deben cuadrar |
| Etapas | Oportunidades estancadas, citas pasadas en «Agendada» | `search_opportunities` por etapa |
| Citas | Citas pasadas sin marcar showed / no-show | `get_calendar_events` del periodo, filtrar estado |
| Bot | Modo (Off / Suggestive / Auto-Pilot), canales, filtros por etiqueta, prompt vivo vs respaldo, KB contradictoria | Navegador: AI Agents → Conversation AI (la API casi no expone agentes) |
| Custom values | Vacíos, con datos de otra cuenta (snapshot), datos por contacto guardados como custom value | Settings → Custom Values / API |
| Canales | Instagram, Facebook, WhatsApp, Google Calendar del usuario, correo de envío | Settings → Integrations, Settings → WhatsApp |
| Plantillas WA | Aprobadas, rechazadas, en revisión; workflows que usan una no aprobada | Settings → WhatsApp → Templates |
| Reparto | Distribución real de leads por asesor vs la configurada | Contar `assignedTo` de contactos nuevos del periodo |
| Dueños | Oportunidad con dueño distinto al del contacto | Cruzar `assignedTo` de ambos |
| Audit Log | Quién cambió qué y cuándo | Settings → Audit Logs (export CSV) |

## 3. Conteos baratos

Para totales no hace falta paginar todo:

- Llama la búsqueda con **`limit: 1`** y lee **`meta.total`** (o el total que devuelva el endpoint).
- Repite con filtros (etapa, etiqueta, fecha) para tener cada número.
- Pagina completo solo cuando necesites leer registros (p. ej. citas sin estado).

Ejemplos de preguntas que se responden así: contactos nuevos con `lead-landing` del periodo; oportunidades en
Cotización enviada; contactos con `no-show`.

## 4. Audit Log: cómo leerlo sin equivocarte

| Limitación | Qué hacer |
|---|---|
| No registra `monetaryValue` (montos de oportunidad) | Los montos se leen del estado actual, no del log |
| No guarda el valor anterior, solo el nuevo | Reconstruye la historia en orden cronológico |
| Renombrar una etapa parece un movimiento | Lee los cambios de etapa por **ID de etapa** en el CSV crudo, no por nombre |
| El export viene en **UTC** | Convierte a la zona del agente (CDMX = UTC−6) antes de concluir «fue de noche» |
| Las **notas** explican el porqué | Cruza notas (sobre todo las automáticas) con los eventos de etapa: ahí viene «pendiente de pago», «pidió otra cotización» |

## 5. Reporte de actividad: «tocado» vs «avanzó»

| Métrica | Campo | Significa |
|---|---|---|
| Tocado | `updatedAt` de la oportunidad | Alguien o algo la editó (nota, etiqueta, valor, dueño) |
| Avanzó | `lastStageChangeAt` | Cambió de etapa |

Una oportunidad «tocada» todos los días pero sin `lastStageChangeAt` reciente está estancada. Reporta ambos números
por etapa y por asesor. Si el campo no viene en la respuesta del endpoint, dilo en el reporte en lugar de suponer.

## 6. Herramientas de lectura (MCP/API de GHL)

| Pregunta | Herramienta típica | Nota |
|---|---|---|
| ¿Qué cuenta es? | `get_location` | Compara nombre e ID antes de seguir |
| ¿Qué workflows hay? | `get_workflows` | Trae nombre, estado y versión; no trae los pasos |
| ¿Qué pipelines y etapas? | `get_pipelines` | Guarda los IDs de etapa para leer el Audit Log |
| ¿Cuántas oportunidades por etapa? | `search_opportunities` con `limit: 1` | Lee el total; filtra por pipeline y etapa |
| ¿Qué citas hubo? | `get_calendars` + `get_calendar_events` | Por calendario y rango de fechas |
| ¿Qué hay sin leer? | `search_conversations` | `unreadCount` por conversación |
| ¿Qué dice una conversación? | `get_conversation` / mensajes | Solo las necesarias; son datos personales |
| ¿Campos y custom values? | `get_location_custom_fields` / `get_location_custom_values` | Revisa llaves reales y valores vacíos |

Los nombres exactos cambian según el servidor MCP instalado: lista las herramientas disponibles antes de empezar y
usa solo las de lectura.

## 7. Señales de alerta típicas en cuentas de seguros

- Workflow de confirmación/recordatorio de cita en **Draft**: nadie recibe recordatorio → no-shows.
- Leads que agendaron sin oportunidad (el bot o un DM agendó por otra rama).
- Citas de hace días todavía en «Agendada»: nadie marca asistencia.
- Dos pipelines para el mismo embudo.
- Bot en Auto-Pilot sin filtro `bot-off`: contesta a clientes con siniestro o a quien el agente ya atiende.
- Prompt del bot editado en vivo sin respaldo, o KB con precios viejos que contradicen el prompt.
- `link_agenda` apuntando a otra cuenta (snapshot sin revisar).
- `fecha_vencimiento_poliza` vacía en clientes activos: la renovación nunca se dispara.
- Mensajes de WhatsApp en texto libre en pasos que ocurren días después (fuera de 24 h): fallan sin avisar.
- Leads calientes (preguntaron precio, pidieron cotización) sin respuesta humana en más de 24 h.

## 8. Entregable

Un documento corto (o mensaje) con:

1. **Resumen en 3–5 líneas:** qué funciona, qué está roto, qué cuesta dinero hoy.
2. **Números del periodo:** leads por origen, citas, asistencia, cotizaciones, pólizas, mensajes sin leer.
3. **Hallazgos priorizados:**

| Prioridad | Criterio |
|---|---|
| P0 | Se pierden leads o se mandan mensajes erróneos ahora mismo |
| P1 | Rompe la medición o el seguimiento (oportunidades faltantes, citas sin estado) |
| P2 | Orden y mantenimiento (nombres, etiquetas sobrantes, workflows viejos en Draft) |

   Cada hallazgo: qué se vio, evidencia (conteo, ID o captura), impacto, acción propuesta y si requiere OK.
4. **Preguntas para el agente:** lo que no se puede saber desde GHL (¿asistió X?, ¿qué pipeline es el oficial?).
5. **Lo que no se revisó** y por qué (permisos, API sin acceso al bot).

Usa iniciales o los primeros caracteres del ID para referirte a contactos en el reporte; no copies datos
personales fuera de GHL.

## 9. Checklist rápido

1. [ ] Subcuenta verificada y periodo definido.
2. [ ] Bandeja: `unreadCount` total y leads calientes sin respuesta.
3. [ ] Workflows: publicados, Draft, duplicados por trigger.
4. [ ] Pipeline: contactos vs citas vs oportunidades.
5. [ ] Citas sin estado.
6. [ ] Bot: modo, canales, filtros, prompt y KB.
7. [ ] Custom values y canales conectados.
8. [ ] Plantillas de WhatsApp.
9. [ ] Reparto y dueños.
10. [ ] Hallazgos P0/P1/P2 entregados sin haber cambiado nada.
