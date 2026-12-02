# Calendarios y formularios

Cómo configurar el calendario de asesorías y el formulario de cotización de un agente de seguros, y los detalles que
rompen la agenda si no se conocen. Ruta: Calendars (menú) y Settings → Calendars; formularios en Sites → Forms.

## Tipos de calendario

| Tipo | Cuándo | Nota |
|---|---|---|
| Personal (Personal Booking) | Un solo anfitrión, para siempre | **No se puede cambiar de tipo** después |
| Round Robin | Uno o varios asesores; reparte citas | Recomendado aunque hoy sea un solo agente |
| Class / Collective / Service | Grupales o recursos | Poco usado en seguros |

**Pasar de Personal a Round Robin:**
1. Crea un calendario nuevo tipo Round Robin con la misma configuración.
2. Asigna los usuarios (Round Robin **exige** al menos un usuario asignado o no ofrece horarios).
3. Copia el formulario, las preguntas y los textos de confirmación.
4. Actualiza el trigger en **todos** los workflows que usan el calendario viejo (ver `ciclo-de-cita.md`).
5. Cambia `link_agenda` y cualquier embebido en sitios o landings.
6. Deja el viejo activo unos días por las citas ya agendadas; luego desactívalo (con OK).

**Renombrar** un calendario conserva su slug (la URL de reserva no cambia). Para cambiar el slug hay que editarlo
explícitamente, y eso rompe los links publicados.

## Configuración base

| Parámetro | Valor para asesoría de seguros |
|---|---|
| Duración | 30 min |
| Buffer | 15 min |
| Aviso mínimo | 2–12 h |
| Ventana de reserva | 5–14 días |
| Máximo de citas por día | Opcional (4–6) |
| Ubicación | Google Meet, o dirección para citas presenciales |
| Confirmación | Automática (sin aprobación manual) |
| Invitación | Invitación de Google Calendar al contacto activada |

## Disponibilidad y Google Calendar

- Cada usuario define su horario en **Calendars → My availability** (o en la pestaña de disponibilidad del
  calendario si se usa horario propio del calendario).
- **Cada usuario conecta su Google Calendar desde su propio login** (Settings → Profile / Calendars → conexión). Un
  admin no puede conectarlo por él. Sin esa conexión: no hay liga de Meet automática y no se bloquean los horarios
  ocupados en su agenda personal.
- Revisa la zona horaria del usuario y la de la cuenta: si difieren, los horarios ofrecidos salen corridos.

## Citas presenciales

En la ubicación usa los datos del contacto o del agente:

```
{{contact.address1}}, {{contact.city}}, {{contact.state}}
```

o un custom value con la dirección de la oficina. Si la cita puede ser presencial u online, ofrece dos calendarios
(o un campo «modalidad» en el formulario) en lugar de mezclar.

## Textos de consentimiento

El formulario del calendario y los formularios de Sites traen textos de consentimiento y botones en inglés
(«I agree to receive…», «Schedule Meeting»). Tradúcelos en la configuración del formulario/calendario y revisa en
el link público que salgan en español.

## Formulario dentro del calendario

- El calendario puede usar su formulario por defecto o uno de Sites → Forms. Usar un formulario propio permite
  preguntas de calificación (tipo de seguro, presupuesto, aseguradora actual) que se guardan en campos del contacto.
- Para cambiar una pregunta se edita ese formulario en GHL, no el sitio donde está embebido.
- Teléfono obligatorio, con código de país +52 por defecto.

## Campos ocultos y parámetros de URL

GHL llena un campo del formulario cuando su **query key es igual al nombre del parámetro** de la URL.

| Paso | Detalle |
|---|---|
| 1 | Crea el campo del contacto (TEXT), p. ej. en la carpeta «Meta/atribución» |
| 2 | Agrégalo al formulario como **oculto** (hidden) |
| 3 | En sus opciones, pon la query key = nombre del parámetro (`utm_campaign`, `fbc`…) |
| 4 | Llama el calendario con `?utm_campaign=x&utm_content=y` |
| 5 | Haz una reserva de prueba y revisa el contacto: el campo debe traer el valor |

- **Nunca uses `event_id` como parámetro.** GHL lo reserva para reagendar citas y el calendario responde 404. Usa un
  nombre propio, p. ej. `meta_event_id`.
- **Prueba cualquier parámetro nuevo con curl antes de publicarlo:**

```bash
curl -s -o /dev/null -w "%{http_code}\n" "https://<dominio-del-widget>/widget/booking/<calendarId>?mi_parametro=prueba"
# 200 = bien; 404 = parámetro reservado o slug/ID incorrecto
```

- Valores vacíos: no los mandes en la URL.

## Embeber el calendario en un sitio propio

Snippet base (el dominio del widget es el de la cuenta: `api.leadconnectorhq.com`, `link.<dominio-de-marca-blanca>`, etc.):

```html
<iframe src="https://<dominio-del-widget>/widget/booking/<calendarId>?utm_campaign=x"
        id="<calendarId>_embed" style="width:100%;border:none;overflow:hidden;"
        title="Agenda tu asesoría"></iframe>
<script src="https://<dominio-del-widget>/js/form_embed.js" type="text/javascript"></script>
```

| Detalle | Por qué |
|---|---|
| El `id` del iframe **empieza con el ID del calendario** | `form_embed.js` localiza así el marco al que le manda la altura |
| `form_embed.js` ajusta la altura automáticamente | Sin él, el calendario queda con altura fija y scroll interno (malo en el navegador de WhatsApp/Instagram) |
| **No** pongas `scrolling="no"` (aunque el snippet oficial lo trae) | Si el script no carga, el calendario queda recortado y nadie puede agendar |
| Bug al recargar | El script esconde el iframe al arrancar y lo revela cuando el widget avisa. Si ese aviso no llega (pasa al recargar), queda invisible. Respaldo: a los ~6 s, si sigue oculto, quitarle `visibility:hidden`/`opacity:0` desde tu código |
| Calendario que se monta y desmonta (modal) | El script solo escanea iframes al cargar: recárgalo en cada montaje (con cache-buster) |
| Aviso de cita completada | No hay evento «booking completed». El único aviso es el `postMessage` `["set-sticky-contacts", …]` que manda el widget al guardar los datos. Valida `event.origin` = dominio del widget antes de usarlo |
| Diseño | El widget **no hereda** fuentes ni colores del sitio. Se ajusta en la configuración del calendario (color principal, plantilla de widget) |

Uso típico del `postMessage`: disparar el evento `Schedule` del píxel con el mismo `event_id` que viaja en el campo
oculto (ver `webhooks-y-meta-capi.md`).

## Formulario «Cotiza tu seguro» (Sites → Forms)

| Elemento | Configuración |
|---|---|
| Campos | Nombre, teléfono (+52, obligatorio), correo, `tipo_de_seguro`, edad, presupuesto, aseguradora actual, vencimiento |
| Consentimiento | Checkbox obligatorio: aviso de privacidad + recibir WhatsApp y correo |
| Campos ocultos | `utm_campaign`, `utm_content` (y `fbc`, `fbp` si hay sitio propio) |
| Al enviar | Redirigir al calendario (`link_agenda`) o mensaje de gracias con el link |
| Workflow | Trigger Form Submitted (ver `workflows-seguros.md`, 03) |

- Copia la URL pública del formulario a `{{custom_values.link_cotizador}}`.
- Si se archiva un formulario usado en un trigger, el nodo del workflow muestra una alerta naranja; cámbialo y guarda.

## Checklist del calendario

1. [ ] Tipo correcto (Round Robin) y usuario(s) asignado(s).
2. [ ] Google Calendar conectado por cada usuario desde su login.
3. [ ] Duración, buffer, aviso mínimo y ventana configurados.
4. [ ] Textos en español (formulario, botones, confirmación).
5. [ ] Link público abre y ofrece horarios; reserva de prueba crea el contacto con campos ocultos llenos.
6. [ ] `link_agenda` actualizado.
7. [ ] Workflows de cita apuntando a este calendario.
