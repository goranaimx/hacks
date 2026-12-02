# Secuencias de correo para un agente de seguros

Las mismas 10 secuencias de WhatsApp, en correo. Se pegan en Marketing › Emails › Templates o en la
acción «Send Email» del workflow. Cómo pegar HTML, dominio y entregabilidad: `references/correos.md`.

- **Remitente:** `{{custom_values.nombre_agente}}` con una dirección del subdominio de envío.
- **Texto plano:** cada correo es corto y funciona tal cual en el campo Plain Text.
- **Fechas y links de cita** (`{{appointment.*}}`) solo funcionan en workflows disparados por cita.
- Sin palabras gatillo en asuntos (gratis, urgente, garantizado) y sin MAYÚSCULAS.

**Pie de todos los correos:**

```
{{custom_values.nombre_agente}} · Agente de seguros · Cédula {{custom_values.cedula_agente}}
WhatsApp {{custom_values.whatsapp_agente}}
Si no quieres recibir más correos, da clic aquí: {{unsubscribe_link}}
```

Si el agente no quiere mostrar cédula o WhatsApp, quita esa parte; `{{unsubscribe_link}}` se queda.

---

## 1. Confirmación de cita · al agendar

**Asunto:** Tu asesoría quedó agendada
**Preheader:** {{custom_values.duracion_asesoria}} para revisar tus opciones de seguro

Hola {{contact.first_name}}:

Tu asesoría de seguros quedó confirmada:

Día: {{appointment.only_start_date}}
Hora: {{appointment.only_start_time}} (hora del centro de México)
Enlace: {{appointment.meeting_location}}

Para aprovecharla, ten a la mano tu póliza actual si ya tienes una y piensa en cuánto te gustaría
invertir al mes.

¿Necesitas cambiar el horario? Elige otro aquí: {{appointment.reschedule_link}}

Nos vemos,
{{custom_values.nombre_agente}}

## 2. Recordatorio 24 h

**Asunto:** Mañana es tu asesoría, {{contact.first_name}}
**Preheader:** A las {{appointment.only_start_time}}: qué tener a la mano

Hola {{contact.first_name}}:

Te recuerdo que mañana a las {{appointment.only_start_time}} es tu asesoría de seguros.

Si tienes una póliza, tenla a la mano: así comparamos coberturas y vemos si te conviene ajustar
algo.

¿Ya no te queda el horario? Reagenda aquí: {{appointment.reschedule_link}}

{{custom_values.nombre_agente}}

## 3. Recordatorio 1 h

**Asunto:** En una hora: tu asesoría de seguros
**Preheader:** Te esperamos a las {{appointment.only_start_time}}

Hola {{contact.first_name}}:

En una hora empieza tu asesoría. Entra aquí unos minutos antes: {{appointment.meeting_location}}

{{custom_values.nombre_agente}}

---

## 4. Cotización · día 1

**Asunto:** ¿Pudiste revisar tu cotización?
**Preheader:** Si algo no quedó claro, te lo explico

Hola {{contact.first_name}}:

Ayer te envié la cotización de tu seguro de {{contact.tipo_de_seguro}}. ¿Pudiste revisarla?

Si algún término no quedó claro (deducible, coaseguro, suma asegurada), responde a este correo y
te lo explico sin rodeos.

{{custom_values.nombre_agente}}

## 5. Cotización · día 3

**Asunto:** Podemos ajustar tu cotización
**Preheader:** Hay formas de que quede más cómoda para tu bolsillo

Hola {{contact.first_name}}:

Si la propuesta te pareció alta o le falta algo, se puede ajustar. Cambiar el deducible, la suma
asegurada o la aseguradora mueve mucho el precio.

¿Lo vemos en una llamada de 10 minutos? Elige horario aquí: {{custom_values.link_agenda}}

{{custom_values.nombre_agente}}

## 6. Cotización · día 7

**Asunto:** Una comparación para decidir con calma
**Preheader:** Tu opción frente a otra aseguradora, lado a lado

Hola {{contact.first_name}}:

Elegir un seguro no se decide a la ligera, y está bien tomarse el tiempo. Si te ayuda, te preparo
una comparación de tu opción con otra aseguradora para que decidas con toda la información.

Solo responde «comparar» y te la mando.

{{custom_values.nombre_agente}}

## 7. Cotización · día 14, cierre

**Asunto:** Mi último correo sobre tu cotización
**Preheader:** Para no saturarte

Hola {{contact.first_name}}:

Este es mi último correo sobre tu cotización; no quiero saturarte.

Solo un dato: las primas suelen cambiar con la edad y con los ajustes anuales de las aseguradoras,
así que conviene no dejarlo mucho tiempo. Si más adelante quieres retomarlo, responde a este correo
o agenda aquí: {{custom_values.link_agenda}}

Gracias por tu tiempo,
{{custom_values.nombre_agente}}

---

## 8. Referidos · 30 días después de emitir la póliza

**Asunto:** ¿Conoces a alguien a quien le sirva esto?
**Preheader:** Le doy la misma atención que a ti

Hola {{contact.first_name}}:

Gracias por confiar en mí para proteger lo que más te importa.

Si conoces a alguien que quiera revisar su seguro de gastos médicos, vida, auto o retiro, me
ayudaría mucho que me compartieras su nombre y número, con su permiso. Le doy la misma atención
que a ti, sin compromiso.

Solo responde este correo con sus datos.

{{custom_values.nombre_agente}}

## 9. Renovación · 30 días antes del vencimiento

**Asunto:** Tu póliza vence el {{contact.fecha_vencimiento_poliza}}
**Preheader:** Revisémosla con tiempo para que no te quedes sin cobertura

Hola {{contact.first_name}}:

Tu póliza {{contact.numero_poliza}} vence el {{contact.fecha_vencimiento_poliza}}.

Te escribo con tiempo para:
1. Revisar que la cobertura siga ajustándose a lo que necesitas.
2. Comparar si hay una opción que te convenga más.
3. Dejar lista la renovación antes del vencimiento, sin perder antigüedad.

Agenda 15 minutos aquí: {{custom_values.link_agenda}}

{{custom_values.nombre_agente}}

## 10. Cumpleaños

**Asunto:** Feliz cumpleaños, {{contact.first_name}} 🎉
**Preheader:** Un saludo de {{custom_values.nombre_agente}}

Hola {{contact.first_name}}:

¡Feliz cumpleaños! Te deseo un año lleno de salud, proyectos y buenos momentos con los tuyos.

Un abrazo,
{{custom_values.nombre_agente}}

---

## Cómo se conectan

| Secuencia | Trigger del workflow | Sale si |
|---|---|---|
| 1–3 | Cita agendada en el calendario de asesoría (esperas relativas a la cita) | Cita cancelada o reagendada |
| 4–7 | Etiqueta `cotizacion-enviada` o etapa «Cotización enviada» | Agenda, se vuelve cliente, responde o pide baja |
| 8 | Etapa «Póliza emitida» + espera 30 días | Pide baja |
| 9 | Fecha `fecha_vencimiento_poliza` menos 30 días | Renovó |
| 10 | Cumpleaños del contacto (campo de fecha de nacimiento) | — |

Si el contacto tiene teléfono, manda WhatsApp (`whatsapp-plantillas.md`) y usa el correo como
respaldo o complemento; no mandes los dos el mismo día para lo mismo, salvo confirmación de cita.
