# Instagram: palabras clave GMM, VIDA, RETIRO y AUTO

Textos para los workflows «Comenta PALABRA» y «Escribe PALABRA por DM». Reglas y armado:
`references/meta-ig-whatsapp.md` §3 y §4.

## Estructura común

```
Comentario con la palabra en el post o anuncio («Post is» = esa publicación)
 → Guard: si tiene <palabra>-entregado, termina
 → Respuesta pública (Randomizer, 3 textos)
 → Etiquetas: lead-instagram, ig-comenta-<palabra>, y gmm / vida / retiro / autos
 → Campo fuente_lead = Instagram
 → Oportunidad en el pipeline de ventas, etapa de prospecto nuevo
 → DM 1 privado con botón «Mándamelo» · Wait for reply 1440 min
     ├─ Botón → DM 2 (link + pregunta) → etiqueta <palabra>-entregado → contesta el bot
     └─ Sin botón → If/Else teléfono → plantilla de WhatsApp
                    If/Else correo → correo (contenido/correos-secuencias.md)
                    ninguno → fin
```

- **Palabra en el copy del post:** «Comenta GMM y te mando la info por DM».
- **Contains phrase** sin distinguir mayúsculas, con variantes con y sin acento.
- Si la persona escribe la palabra **por DM** (sin comentar), la ventana ya está abierta: manda
  directo el DM 2, sin botón.
- El DM 1 es la única respuesta privada que Meta permite por comentario. No pongas el link ahí.
- Valores usados: `{{custom_values.nombre_agente}}`, `{{custom_values.link_info_gmm}}`,
  `{{custom_values.link_info_vida}}`, `{{custom_values.link_info_retiro}}`,
  `{{custom_values.link_info_autos}}`, `{{custom_values.link_agenda}}`. Si el agente no tiene página
  de información por ramo, el DM 2 manda solo la pregunta y el bot sigue.

---

## GMM

**Variantes:** `gmm`, `gastos medicos`, `gastos médicos`, `medico`, `médico`

**Respuesta pública (rotar):**
1. Listo, te escribí por DM 📩
2. Va, revisa tus mensajes
3. Ya te mandé la info por privado

**DM 1 (con botón «Mándamelo»):**
> Hola {{contact.first_name}}, vi tu comentario sobre gastos médicos. Te preparé una guía corta de cómo elegir uno sin pagar de más. Toca el botón y te la mando 👇

**DM 2 (tras el botón):**
> Aquí está: {{custom_values.link_info_gmm}}
> Y para orientarte mejor, ¿el seguro sería solo para ti o también para tu familia?

## VIDA

**Variantes:** `vida`, `seguro de vida`

**Respuesta pública (rotar):**
1. Te escribí por DM 📩
2. Va, ya te mandé la info por mensaje
3. Revisa tu bandeja, ahí te dejé todo

**DM 1 (con botón «Mándamelo»):**
> Hola {{contact.first_name}}, vi tu comentario sobre seguros de vida. Te preparé una explicación corta de cómo funcionan y qué opciones hay. Toca el botón y te la mando 👇

**DM 2:**
> Aquí está: {{custom_values.link_info_vida}}
> Cuéntame, ¿buscas sobre todo proteger a tu familia o también que genere un ahorro?

## RETIRO

**Variantes:** `retiro`, `jubilacion`, `jubilación`, `ppr`

**Respuesta pública (rotar):**
1. Te escribí por DM 📩
2. Va, te mandé la info por privado
3. Ya te escribí, revisa tus mensajes

**DM 1 (con botón «Mándamelo»):**
> Hola {{contact.first_name}}, vi tu comentario sobre el retiro. Te preparé una guía corta de cómo empezar a planearlo. Toca el botón y te la mando 👇

**DM 2:**
> Aquí está: {{custom_values.link_info_retiro}}
> Para orientarte, ¿a qué edad te gustaría retirarte?

## AUTO

**Variantes:** `auto`, `autos`, `carro`, `coche`

**Respuesta pública (rotar):**
1. Listo, te escribí por DM 🚗
2. Va, revisa tus mensajes
3. Ya te mandé los detalles por privado

**DM 1 (con botón «Mándamelo»):**
> Hola {{contact.first_name}}, vi tu comentario sobre seguro de auto. Te ayudo a comparar opciones entre varias aseguradoras. Toca el botón y empezamos 👇

**DM 2:**
> Va, para cotizarte necesito unos datos. ¿Qué auto tienes? Marca, modelo y año.

(El bot sigue con uso y código postal, y ofrece la asesoría. Si el bot cotiza autos o no lo
decide el agente; ver `references/conversation-ai.md` §9.)

---

## Seguimiento si no tocó el botón

Instagram ya no deja escribirle. Solo por WhatsApp (plantilla aprobada) o correo:

| Canal | Qué mandar |
|---|---|
| WhatsApp, con teléfono | Plantilla de Marketing aprobada; por ejemplo una versión de `seg_cotizacion_d3` adaptada a «te escribo por la info que pediste en Instagram» (crear y aprobar aparte) |
| Correo, con correo | Correo corto con el link de información y `{{custom_values.link_agenda}}` |
| Ninguno | Fin. No intentes otro DM: no se entrega |

Casi siempre, quien solo comentó no tiene teléfono ni correo: el botón es lo que más convierte.

## Preguntas que llegan sin palabra clave

Ejemplos reales del tipo de mensaje que no dispara el flujo: «¿cuánto cuesta el de gastos
médicos?», «info», «me interesa», «¿cuándo es la sesión?». Que los conteste el bot (filtro del
canal sin exigir etiqueta de palabra) o un workflow de primer DM con ramas. Revisa cada semana los
DMs que no dispararon nada.

## Medir

| Métrica | Cómo |
|---|---|
| Comentaron | Contactos con `ig-comenta-<palabra>` |
| Tocaron el botón | Contactos con `<palabra>-entregado` |
| Conversaron | Conversaciones con respuesta después del DM 2 |
| Agendaron | Citas con etiqueta de la palabra |
