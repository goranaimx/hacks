# Workflows para un agente de seguros

Recetas trigger por trigger. T = trigger, A = acción, F = filtro. Se construyen en Automation → Workflows →
Create workflow → Start from scratch y se quedan en **Draft** hasta que el agente diga «publica». Los nombres de
etiquetas, campos y etapas son los de `plantilla-seguros.md`.

## Convenciones (aplican a todos)

| Regla | Detalle |
|---|---|
| Nombre | `NN · Qué hace` (p. ej. `04 · Cita agendada: confirmación y recordatorios`), en una carpeta «Seguros» |
| Re-entry | Apagado, salvo recordatorios que se repiten (citas, renovación, cumpleaños) |
| Ventana de envío | Settings del workflow: lunes a sábado 9:00–20:00, zona horaria de la cuenta |
| WhatsApp | Antes de enviar, If/Else «Phone is not empty». Rama sin teléfono → el mismo texto por correo |
| WhatsApp fuera de 24 h | Solo **plantillas aprobadas por Meta**. Texto libre solo si el contacto escribió en las últimas 24 h |
| Mover etapa | Acción *Create/Update Opportunity* en el pipeline de seguros. *Allow backward movement* y *Allow duplicate opportunities* apagados |
| Después de un Wait | Vuelve a checar (If/Else) que sigue en la etapa o sin la etiqueta que lo sacaría; los datos cambian mientras espera |
| Pruebas | Con un contacto del propio agente con etiqueta `prueba`, nunca con un cliente |

## Orden de construcción recomendado

Primero lo que no depende de conectar canales, para poder probar de inmediato:

1. `04` Cita agendada · 2. `05` No-show · 3. `06` Cotización enviada · 4. `07` Póliza emitida · 5. `08` Renovación ·
6. `09` Cumpleaños · 7. `10` Perdida · 8. `03` Formulario · 9. `11` Nurture no-agendó · 10. `13` Alerta 72 h ·
11. `12` Reactivación · 12. `14` Facebook Lead Ads · 13. `02` WhatsApp · 14. `01` Instagram.

---

## 01 · Lead Instagram por palabra clave (resumen)

Uno por palabra (GMM, VIDA, AUTO, RETIRO). Detalle completo, permisos de Meta y filtros en `meta-ig-whatsapp.md`.

| # | Tipo | Configuración |
|---|---|---|
| T1 | Trigger | Instagram – Comment on post · Post: el de campaña · *Contains phrase*: la palabra |
| A1 | Acción | Reply to comment (público, corto) |
| A2 | Acción | Send Instagram DM con el siguiente paso |
| A3 | Acción | Add Tag `lead-instagram` + producto · Update field `fuente_lead` = Instagram |
| A4 | Acción | Create/Update Opportunity → Prospecto nuevo |
| A5 | Acción | Wait hasta que responda (máx. 24 h) → If/Else: respondió → Contactado; no → seguimiento |

## 02 · Lead WhatsApp entrante

| # | Tipo | Configuración |
|---|---|---|
| T1 | Trigger | Customer Replied · Canal WhatsApp |
| F1 | Filtro | No tiene `lead-whatsapp` ni `cliente-activo` |
| A1 | Acción | Add Tag `lead-whatsapp` · `fuente_lead` = WhatsApp |
| A2 | Acción | Create/Update Opportunity → Prospecto nuevo |
| A3 | Acción | Internal Notification al usuario asignado: «Nuevo lead por WhatsApp: {{contact.name}}» |

La ventana de 24 h está abierta porque él escribió: el bot o el agente pueden responder con texto libre.

## 03 · Lead de formulario / landing

| # | Tipo | Configuración |
|---|---|---|
| T1 | Trigger | Form Submitted · «Cotiza tu seguro» |
| A1 | If/Else | Por `tipo_de_seguro` → Add Tag `gmm` / `vida` / `autos` / `retiro` |
| A2 | Acción | Add Tag `lead-landing` · `fuente_lead` = Landing |
| A3 | Acción | Create/Update Opportunity → Prospecto nuevo · Nombre `{{contact.name}} – {{contact.tipo_de_seguro}}` |
| A4 | Acción | Phone is not empty → WhatsApp (plantilla aprobada) / si no → Email: «Recibí tu solicitud de {{contact.tipo_de_seguro}}. Agenda aquí: {{custom_values.link_agenda}}» |
| A5 | Acción | Internal Notification «Nuevo lead de landing» |
| A6 | Acción | Wait 24 h → If/Else: ¿tiene `asesoria-agendada`? No → Add Tag `no-agendo` (arranca el 11) + Create Task «Llamar a {{contact.name}}» |

## 14 · Lead de Facebook Lead Ads

| # | Tipo | Configuración |
|---|---|---|
| T1 | Trigger | Facebook Lead Form Submitted · Filtro *Form is*: el formulario (agrega formularios de uno en uno) |
| A1 | Acción | Add Tag `lead-facebook` + producto · `fuente_lead` = Facebook |
| A2 | Acción | Create/Update Opportunity → Prospecto nuevo (o «Nuevo» en la variante B) |
| A3 | Acción | Mensaje con `link_agenda` (plantilla de WhatsApp o correo) |

- **Mapeo:** Settings → Integrations → Facebook forms → *Map Fields*: cada pregunta del formulario de Meta a su
  campo de GHL. Si creaste el campo con la página abierta, recarga antes. Formulario nuevo = mapeo nuevo.
- **Prueba:** Lead Ads Testing Tool de Meta (`developers.facebook.com/tools/lead-ads-testing`) → página → formulario
  → crear lead → seguir estado hasta que LeadConnector diga Success. **Espera ~4 min** antes de buscarlo en GHL.
- Un formulario archivado en Meta deja una alerta naranja en el trigger; quítalo y guarda.

## 04 · Cita agendada: confirmación y recordatorios

| # | Tipo | Configuración |
|---|---|---|
| T1 | Trigger | Customer Booked Appointment (o Appointment Status = Confirmed) · Calendario: Asesoría de seguros |
| A1 | Acción | Create/Update Opportunity → Cita agendada · Add Tag `asesoria-agendada` · Remove Tag `no-agendo` |
| A2 | Acción | Confirmación inmediata (WhatsApp plantilla + correo) con `{{appointment.start_time}}` y `{{appointment.meeting_location}}` |
| A3 | Acción | Wait → Event/Appointment time: 24 h antes → recordatorio |
| A4 | Acción | Wait → 1 h antes → recordatorio + Internal Notification al agente |
| — | Goal | Appointment cancelled → sale del workflow |

- **Re-entry: encendido** (si reagenda debe recibir los nuevos recordatorios).
- Si la cita se agenda con menos de 24 h, GHL se salta el paso de 24 h. Es normal.
- Versión completa con pre-llamada, no-show y post-llamada: `ciclo-de-cita.md`.

## 05 · No-show

| # | Tipo | Configuración |
|---|---|---|
| T1 | Trigger | Appointment Status = No-show · Calendario: Asesoría de seguros |
| A1 | Acción | Add Tag `no-show` · mover etapa (No-show en variante B) |
| A2 | Acción | Wait 15 min → mensaje con `{{appointment.reschedule_link}}` o `{{custom_values.link_agenda}}` |
| A3 | Acción | Wait 48 h o hasta Appointment booked |
| A4 | If/Else | ¿Agendó? Sí → Remove Tag `no-show` → fin. No → Create Task «Llamar a {{contact.name}} (no-show)» |

## 06 · Cotización enviada (días 1, 3, 7, 14)

| # | Tipo | Configuración |
|---|---|---|
| T1 | Trigger | Contact Tag Added · `cotizacion-enviada` |
| A1 | Acción | Mover etapa → Cotización enviada |
| A2 | Acción | Wait 1 día → seguimiento día 1 |
| A3 | Acción | Wait 2 días → día 3 |
| A4 | Acción | Wait 4 días → día 7 |
| A5 | Acción | Wait 7 días → día 14 |
| A6 | Acción | Wait 2 días → If/Else ¿sigue en Cotización enviada? Sí → mover a Perdido (motivo «Sin respuesta») |
| — | Goal | Oportunidad pasa a Negociación, Póliza emitida o Perdido; o el contacto responde (→ Internal Notification) |

Antes de cada envío, If/Else: ¿sigue en Cotización enviada? Si el agente la movió a mano, no mandes nada.

## 07 · Póliza emitida

| # | Tipo | Configuración |
|---|---|---|
| T1 | Trigger | Pipeline Stage Changed → Póliza emitida |
| A1 | Acción | Add Tag `cliente-activo` · Remove Tag `cotizacion-enviada`, `no-show`, `no-agendo` |
| A2 | Acción | Create Task (al usuario asignado): «Capturar número de póliza y fecha de vencimiento de {{contact.name}}» |
| A3 | Acción | Wait 7 días → mensaje de solicitud de referidos (plantilla) |
| A4 | Acción | Wait hasta que responda (máx. 5 días) → Internal Notification si respondió |

Sin `fecha_vencimiento_poliza` el 08 nunca se dispara: por eso la tarea de A2 no es opcional.

## 08 · Renovación a 30 días

| # | Tipo | Configuración |
|---|---|---|
| T1 | Trigger | Custom Date Reminder · campo `fecha_vencimiento_poliza` · 30 días antes · 10:00 |
| F1 | Filtro | Tiene `cliente-activo` |
| A1 | Acción | Add Tag `renovacion-proxima` |
| A2 | Acción | Mensaje de renovación (plantilla de WhatsApp + correo) |
| A3 | Acción | Create Task: «Renovación de {{contact.numero_poliza}} vence {{contact.fecha_vencimiento_poliza}}» |
| A4 | Acción | Wait 15 días → If/Else ¿sigue con `renovacion-proxima`? Sí → Internal Notification de alerta |

**Re-entry encendido** (se repite cada año). Al renovar, el agente quita `renovacion-proxima` y actualiza la fecha.

## 09 · Cumpleaños

T1 Birthday Reminder (Date of birth, el mismo día, 9:00) → A1 WhatsApp plantilla si hay teléfono; si no, correo.
Re-entry encendido. Sin fecha de nacimiento capturada no hace nada.

## 10 · Oportunidad perdida (reactivación a 90 días)

| # | Tipo | Configuración |
|---|---|---|
| T1 | Trigger | Pipeline Stage Changed → Perdido |
| A1 | Acción | Remove Tag `cotizacion-enviada`, `no-show` |
| A2 | Acción | Wait 90 días → If/Else ¿sigue en Perdido y sin `cliente-activo`? |
| A3 | Acción | Correo de reactivación con `{{custom_values.link_agenda}}` |

## 11 · Nurture por `no-agendo` (D1, 2, 3, 5, 7, 10, 14)

| # | Tipo | Configuración |
|---|---|---|
| T1 | Trigger | Contact Tag Added · `no-agendo` |
| A1…A7 | Acción | Wait hasta el día 1, 2, 3, 5, 7, 10 y 14 → antes de cada envío, If/Else ¿tiene `asesoria-agendada`? Sí → fin |
| — | Goal | Customer Booked Appointment o Tag Added `asesoria-agendada` → sale |
| Fin | Acción | Día 14 sin agendar → Remove Tag `no-agendo` → mover a Perdido o a nurture largo |

Mezcla canales: correo diario, WhatsApp (plantilla) solo 2 o 3 veces en la secuencia.

## 12 · Reactivación trimestral

T1 programado (Recurring / fecha fija) o lista manual con OK → contactos `cliente-activo` o Perdido con más de 90
días sin mensaje → un correo con contenido útil (revisión de suma asegurada, deducible, nuevo producto). Meter
contactos a mano a un workflow requiere OK del agente.

## 13 · Alerta de 72 h sin movimiento

| # | Tipo | Configuración |
|---|---|---|
| T1 | Trigger | Pipeline Stage Changed (cualquier etapa abierta) |
| A1 | Acción | Update Contact Field `fecha_ultimo_movimiento` = fecha actual |
| A2 | Acción | Wait 72 h |
| A3 | If/Else | ¿`fecha_ultimo_movimiento` sigue igual y la etapa no es Póliza emitida ni Perdido? → Internal Notification / Create Task «{{contact.name}} lleva 72 h sin movimiento» |

Re-entry encendido (cada cambio de etapa reinicia el conteo).

---

## Antes de publicar cualquiera

1. Custom values llenos (`link_agenda`, `nombre_agente`…).
2. Plantillas de WhatsApp aprobadas, o el paso de WhatsApp quitado y solo correo.
3. Usuario asignado en todas las *Create Task* e *Internal Notification*.
4. Ningún otro workflow publicado con el mismo trigger (doble mensaje). Ver `auditoria.md`.
5. Prueba con contacto `prueba`, revisión en Execution logs, OK del agente, Publish.
