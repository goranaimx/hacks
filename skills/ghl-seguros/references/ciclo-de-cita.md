# Ciclo de la cita: anuncio/formulario → cita → asesoría → venta

Receta para el embudo donde el lead llega de un anuncio o formulario, agenda una asesoría y ahí se cierra (o no)
la venta. Usa la variante B del pipeline (`plantilla-seguros.md`): Nuevo → Cotizó sin agendar → Agendada →
No-show → Realizada → Propuesta → Ganado → Perdido. Son tres workflows: **Agendó**, **No-show** y **Post-llamada**.

## Mapa

```
Anuncio / formulario
   └─> Nuevo  ──(no agenda en 24 h)──> Cotizó sin agendar + nurture `no-agendo`
   └─> Agenda ──> [W1 Agendó] ──> Agendada
                     ├─ confirmación inmediata
                     ├─ (si falta >24 h) contenido pre-llamada a las 2 h
                     ├─ recordatorio 24 h y 1 h
                     └─ 30 min después del fin: tarea «¿asistió?»
                           ├─ No-show ──> [W2 No-show] ──> reagendar / invitación alternativa
                           └─ Showed  ──> [W3 Post-llamada] ──> Realizada → Propuesta → Ganado / Perdido
```

## W1 · Agendó

**Trigger:** Customer Booked Appointment · calendario de asesoría. Re-entry **encendido** (reagendar vuelve a
entrar). Goal: Appointment cancelled.

| # | Paso | Detalle |
|---|---|---|
| 1 | Create/Update Opportunity → **Agendada** | **Siempre** al agendar, venga de la etapa que venga. Si no hay oportunidad, la crea. Fuente: `{{contact.source}}` o `fuente_lead` |
| 2 | Add Tag | `asesoria-agendada` · Remove Tag `no-agendo`, `no-show` |
| 3 | Confirmación inmediata | Correo + WhatsApp (plantilla aprobada) con fecha, hora y liga: `{{appointment.start_time}}`, `{{appointment.meeting_location}}`, `{{appointment.add_to_google_calendar}}` |
| 4 | If/Else ¿la cita es en más de 24 h? | Sí → Wait 2 h → contenido pre-llamada (video corto, qué documentos tener a la mano: pólizas actuales, edades, presupuesto). No → sigue; la confirmación ya lleva lo esencial |
| 5 | Wait → 24 h antes | Recordatorio 24 h. Si agendó con menos de 24 h, GHL se salta este paso solo |
| 6 | Wait → 1 h antes | Recordatorio 1 h + Internal Notification al anfitrión |
| 7 | Wait → 30 min después del fin | Create Task al anfitrión (usuario asignado de la cita): «Marca si llegó: showed o no-show. Si no compró, mueve la etapa» |

**Contenido pre-llamada para seguros (ideas):** qué va a revisar en la asesoría, qué traer (póliza actual,
recibo, edades de los asegurados), un caso real anonimizado de por qué conviene revisar la suma asegurada.

## W2 · No-show

**Trigger:** Appointment Status = No-show · mismo calendario.

| # | Paso | Detalle |
|---|---|---|
| 1 | Mover etapa → **No-show** | Add Tag `no-show` |
| 2 | Wait 15 min | Da margen a que el anfitrión corrija si se equivocó al marcar |
| 3 | Mensaje de reagendar | «No logramos conectarnos. ¿Te acomoda otro horario?» + `{{appointment.reschedule_link}}`. Si el paso ya no está dentro de un workflow de cita, usa `{{custom_values.link_agenda}}` |
| 4 | Wait 48 h | |
| 5 | If/Else ¿tiene cita nueva o `asesoria-agendada` reciente? | Sí → fin. No → invitación alternativa: contenido gratuito, grupo o webinar, o una llamada corta en otro formato + tarea de llamar |

## W3 · Post-llamada

**Trigger A:** Appointment Status = Showed → mover etapa a **Realizada**.
**Trigger B (opcional):** Contact Tag Added `no-compro` (lo pone el anfitrión al terminar).

| # | Paso | Detalle |
|---|---|---|
| 1 | Wait 1–3 h | Que no llegue mientras sigue la llamada |
| 2 | If/Else ¿ya es cliente? | Tiene `cliente-activo` o la oportunidad está en Ganado → fin |
| 3 | Seguimiento | Resumen de lo platicado, siguiente paso (propuesta, documentos), link para resolver dudas |
| 4 | Si quedó fecha de seguimiento | Se agenda en el mismo calendario: W1 manda sus recordatorios |

## Reglas que evitan los errores más caros

### Doble confirmación
- **Antes de publicar W1–W3, apaga o reemplaza los workflows viejos que usan el mismo calendario.** Si quedan dos
  publicados, la persona recibe dos confirmaciones en el mismo segundo (o el bot y el workflow mandan las dos).
- Prefiere **reemplazar el contenido** de un workflow existente y renombrarlo, a crear uno nuevo y olvidar el viejo.
- Pasar un workflow viejo a Draft requiere OK; no se borra.

### Cambio de calendario
- Si creas un calendario nuevo (p. ej. para pasar de Personal a Round Robin), **actualiza el trigger en TODOS los
  workflows que dependen del calendario viejo**: confirmación, no-show, post-llamada, CAPI, alertas.
- Puedes dejar ambos calendarios en el trigger durante la transición (varios triggers en el mismo workflow).
- Busca los dependientes abriendo cada workflow con trigger de cita; la lista de workflows no muestra el calendario.

### Status vs etapa
- **Won/Lost no es una etapa.** Cambiar el status a Won o Lost saca la tarjeta de la vista del kanban y la deja
  fuera de los conteos por etapa.
- Regla: status siempre `open`; lo que cambia es la etapa (Ganado, Perdido). Solo usa Won/Lost si el agente lo
  pide para reportes de GHL.

### Compras por pasarela
- Si el cliente paga en línea (Stripe, link de pago), la pasarela o su webhook debe agregar una etiqueta de cliente
  (`cliente-activo`). W3 la revisa para no mandarle seguimiento de venta a quien ya pagó.
- La etapa Ganado la mueve el agente o un workflow sobre esa etiqueta.

### Oportunidad siempre al agendar
- Si una rama del embudo (bot, formulario, DM) agenda sin crear oportunidad, la cita existe pero el pipeline no la
  ve. Por eso W1 crea/actualiza la oportunidad en el propio trigger de cita.

### Marcar asistencia
- Sin «showed / no-show» no hay W2 ni W3, y el embudo no se puede medir. La tarea del paso 7 de W1 es obligatoria.
- En la auditoría, cuenta citas pasadas sin estado (`auditoria.md`).

## Merge fields de cita

Solo funcionan en workflows **disparados por una cita** (Customer Booked Appointment, Appointment Status). En un
workflow disparado por etiqueta o formulario salen vacíos.

| Variable | Contenido |
|---|---|
| `{{appointment.start_time}}` | Fecha y hora de inicio (formato de la cuenta) |
| `{{appointment.end_time}}` | Fin |
| `{{appointment.meeting_location}}` | Liga de Meet/Zoom o dirección |
| `{{appointment.reschedule_link}}` | Link para reagendar esa cita |
| `{{appointment.cancellation_link}}` | Link para cancelar |
| `{{appointment.add_to_google_calendar}}` | Link para agregar a Google Calendar |
| `{{appointment.calendar.calendarName}}` | Nombre del calendario |

Verifica el nombre exacto en el selector de variables del editor (icono `{}`) antes de pegarlo: GHL cambia nombres
entre versiones.

## Prueba de punta a punta

1. Reserva con el contacto de prueba del agente (etiqueta `prueba`), con una cita a más de 24 h.
2. Revisa: confirmación llegó, oportunidad en Agendada, etiqueta `asesoria-agendada`, sin segunda confirmación.
3. Marca la cita como no-show y revisa el mensaje de reagendar.
4. Reagenda desde ese link: W1 debe volver a entrar (re-entry) y mover a Agendada.
5. Marca showed: la oportunidad pasa a Realizada y el seguimiento sale a la hora.
6. Cancela la cita de prueba y, con OK, borra la oportunidad de prueba.
7. Revisa Execution logs de los tres workflows: ningún paso en error.
