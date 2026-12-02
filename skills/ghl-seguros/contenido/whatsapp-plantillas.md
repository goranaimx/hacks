# Plantillas de WhatsApp para un agente de seguros

Diez plantillas listas para crear en Settings › WhatsApp › Templates. Reglas, categorías y botones:
`references/meta-ig-whatsapp.md` §5.

**Cumplen las reglas de Meta:** ninguna empieza ni termina con variable, no hay variables seguidas,
sin links acortados, sin MAYÚSCULAS, sin promoción en las de Utility. Idioma: Spanish (MEX).
Si Meta rechaza una, ajusta el texto y reenvía con `_v2`.

**Antes de cada envío en el workflow:** If/Else «Phone is not empty»; si está vacío, manda la
versión de correo (`correos-secuencias.md`).

**Ejemplos para Meta** (al crear, pide uno por variable; usa datos ficticios): nombre «Ana»,
agente «Laura Pérez», fecha «jueves 4 de diciembre», hora «11:00 am», ramo «gastos médicos»,
póliza «0000-1234», enlace «https://meet.google.com/abc-defg-hij».

---

## 1. `seg_confirmacion_cita` · Utility · al agendar

```
Hola {{1}}, tu asesoría de seguros con {{2}} quedó confirmada para el {{3}} a las {{4}}, hora del centro de México.

Si necesitas cambiar el horario, toca el botón o responde a este mensaje.
```

| Variable | GHL |
|---|---|
| 1 | `{{contact.first_name}}` |
| 2 | `{{custom_values.nombre_agente}}` |
| 3 | `{{appointment.only_start_date}}` |
| 4 | `{{appointment.only_start_time}}` |

Botones de respuesta rápida: «Confirmo» · «Necesito reagendar»

## 2. `seg_recordatorio_24h` · Utility · 24 h antes

```
Hola {{1}}, te recuerdo tu asesoría de seguros de mañana a las {{2}} con {{3}}.

Si ya tienes una póliza, tenla a la mano para revisarla juntos. ¿Nos confirmas que sigue en pie?
```

Variables: 1 `{{contact.first_name}}` · 2 `{{appointment.only_start_time}}` · 3 `{{custom_values.nombre_agente}}`
Botones: «Sí, ahí estaré» · «Necesito reagendar»

## 3. `seg_recordatorio_1h` · Utility · 1 h antes

```
Hola {{1}}, en una hora empieza tu asesoría de seguros.

Entra aquí a la llamada: {{2}} y conéctate unos minutos antes. Te esperamos.
```

Variables: 1 `{{contact.first_name}}` · 2 `{{appointment.meeting_location}}`
Si la asesoría es por teléfono, usa esta versión (`seg_recordatorio_1h_tel`):
`Hola {{1}}, en una hora es tu asesoría de seguros. Te llamamos a este número a las {{2}}, nos escuchamos pronto.`
con 2 = `{{appointment.only_start_time}}`.

---

## 4. `seg_cotizacion_d1` · Utility (Meta puede pasarla a Marketing) · 1 día después de enviar la cotización

```
Hola {{1}}, te escribo para saber si pudiste revisar la cotización de tu seguro de {{2}} que te envié.

Si algún punto no quedó claro, respóndeme por aquí y lo vemos.
```

Variables: 1 `{{contact.first_name}}` · 2 `{{contact.tipo_de_seguro}}`
Si `tipo_de_seguro` puede venir vacío, usa una versión sin la variable 2.

## 5. `seg_cotizacion_d3` · Marketing · día 3

```
Hola {{1}}, ¿qué te pareció la propuesta?

Si quieres, ajustamos la cobertura o el deducible para que quede más cómoda para tu bolsillo. ¿Lo vemos en una llamada de 10 minutos?
```

Variable: 1 `{{contact.first_name}}`
Botones: «Sí, agendemos» · «Tengo una duda»

## 6. `seg_cotizacion_d7` · Marketing · día 7

```
Hola {{1}}, elegir un seguro no es una decisión que se tome a la ligera.

Si te ayuda, te comparo tu opción con la de otra aseguradora para que decidas con toda la información. ¿Te la preparo?
```

Variable: 1 `{{contact.first_name}}`
Botones: «Sí, compárala» · «Ahorita no»

## 7. `seg_cotizacion_d14` · Marketing · día 14, cierre

```
Hola {{1}}, este es mi último mensaje sobre tu cotización para no saturarte.

Las primas suelen cambiar con la edad y con los ajustes anuales de las aseguradoras. Si más adelante quieres retomarlo, aquí estoy.
```

Variable: 1 `{{contact.first_name}}`
Botones: «Quiero retomarlo» · «Por ahora no»

---

## 8. `seg_referidos` · Marketing · 30 días después de emitir la póliza

```
Hola {{1}}, gracias por confiar en mí para proteger lo que más te importa.

Si conoces a alguien que quiera revisar su seguro de gastos médicos, vida, auto o retiro, ¿me compartes su nombre y número con su permiso? Le doy la misma atención que a ti.
```

Variable: 1 `{{contact.first_name}}`
Botones: «Te paso un contacto» · «Ahorita no»

## 9. `seg_renovacion_30d` · Utility · 30 días antes del vencimiento

```
Hola {{1}}, tu póliza {{2}} vence el {{3}}.

Te escribo con tiempo para revisar que tu cobertura siga ajustándose a lo que necesitas y que no te quedes sin protección ni un día. ¿Agendamos 15 minutos esta semana?
```

Variables: 1 `{{contact.first_name}}` · 2 `{{contact.numero_poliza}}` · 3 `{{contact.fecha_vencimiento_poliza}}`
Botones: «Sí, agendemos» · «Ya la renové»
El workflow sale con trigger de fecha (`fecha_vencimiento_poliza` menos 30 días). Revisa el formato
de fecha del campo antes de mandarla.

## 10. `seg_cumpleanos` · Marketing · cumpleaños del contacto

```
Hola {{1}}, ¡feliz cumpleaños! 🎉

Te deseo un año lleno de salud y buenos momentos. Un abrazo de {{2}}, tu agente de seguros.
```

Variables: 1 `{{contact.first_name}}` · 2 `{{custom_values.nombre_agente}}`

---

## Respuestas a los botones (texto libre, dentro de la ventana)

Tocar un botón de respuesta rápida abre la ventana de 24 h. En el workflow: «Wait for reply» con
una rama por botón y un timeout.

| Botón | Acción | Mensaje (Send WhatsApp normal) |
|---|---|---|
| Confirmo / Sí, ahí estaré | Etiqueta `confirmo-whatsapp` | Va, {{contact.first_name}}, te esperamos el {{appointment.only_start_date}} a las {{appointment.only_start_time}}. |
| Necesito reagendar | Etiqueta `pidio-reagendar` | Sin problema, escoge el horario que te acomode aquí: {{appointment.reschedule_link}} |
| Sí, agendemos | Etiqueta `lead-caliente` | Va, elige el horario que te acomode aquí: {{custom_values.link_agenda}} |
| Tengo una duda / Sí, compárala / Te paso un contacto | Notificación al agente | Va, te escribe {{custom_values.nombre_agente}} por aquí. |
| Ya la renové | Etiqueta `renovo-por-su-cuenta` + tarea al agente | Gracias por avisar, {{contact.first_name}}. |
| Ahorita no / Por ahora no | Etiqueta `no-por-ahora`; sale del seguimiento | Va, aquí estoy cuando lo quieras retomar. |
| Otro mensaje | Notificación al agente | (sin respuesta automática) |

## Salidas de los seguimientos

Cada workflow de cotización termina si el contacto agenda, se vuelve cliente (`cliente-activo`),
pide no recibir más mensajes o toca «Ahorita no». Antes de cada plantilla, revisa esas condiciones.
