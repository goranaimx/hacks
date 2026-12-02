# Plantilla de subcuenta para un agente de seguros

Estructura recomendada para que una subcuenta de GHL venda GMM, Vida, Autos y Retiro/PPR. Sirve para armar una
cuenta desde cero, para revisar qué le falta a una existente o para preparar un snapshot. Adáptala a lo que el
agente ya tiene: no borres ni renombres nada que esté en uso sin su OK.

## 1. Pipeline

### Variante A · Venta consultiva (la estándar)

**Nombre sugerido:** «Seguros». Menú Settings → Opportunities & Pipelines → Pipelines → Create pipeline.

| # | Etapa | Entra cuando | Quién la mueve |
|---|---|---|---|
| 1 | Prospecto nuevo | Llega un lead por cualquier canal | Workflow de entrada |
| 2 | Contactado | El lead respondió o el agente habló con él | Workflow (respuesta) o agente |
| 3 | Cita agendada | Reservó en el calendario | Workflow de cita |
| 4 | Cotización enviada | El agente pone la etiqueta `cotizacion-enviada` | Workflow de cotización |
| 5 | Negociación | Hay objeciones, comparativo o ajuste de suma asegurada | Agente |
| 6 | Póliza emitida | La aseguradora emitió | Agente |
| 7 | Perdido | Dijo que no o no respondió al seguimiento | Workflow o agente |

### Variante B · Embudo de aplicación / asesoría (anuncio → cita → asesoría)

Úsala cuando la entrada es un anuncio que lleva directo a agendar (típico en Retiro/PPR y Vida de ticket alto).

| # | Etapa | Entra cuando |
|---|---|---|
| 1 | Nuevo | Dejó datos (formulario o Lead Ad) |
| 2 | Cotizó sin agendar | Llenó el cotizador pero no reservó |
| 3 | Agendada | Reservó cita (siempre, aunque venga de otra etapa) |
| 4 | No-show | No llegó a la cita |
| 5 | Realizada | Asistió a la asesoría |
| 6 | Propuesta | Se le envió propuesta o cotización formal |
| 7 | Ganado | Firmó / pagó primera prima |
| 8 | Perdido | Descartado |

**Reglas del pipeline:**
- Al crear una etapa nueva, la anterior debe tener nombre o GHL no deja agregarla.
- Renombrar una etapa conserva su ID; en reportes y en el Audit Log parecerá que «se movió». Documenta los renombres.
- **Status ≠ etapa.** Poner status Won/Lost saca la tarjeta de la vista normal del kanban. Para medir por etapas,
  deja status `open` y mueve la etapa; usa Won/Lost solo si el agente lo pide para sus reportes.
- Un solo pipeline por embudo. Dos pipelines para el mismo flujo terminan con oportunidades repartidas y nada medible.

## 2. Etiquetas

Todas en **kebab-case y minúsculas** (GHL las guarda en minúsculas de todos modos). Menú Settings → Tags.

| Grupo | Etiquetas | Uso |
|---|---|---|
| Producto | `gmm`, `vida`, `autos`, `retiro` | Filtros, mensajes por producto, reportes |
| Origen | `lead-instagram`, `lead-whatsapp`, `lead-landing`, `lead-facebook`, `referido` | Atribución y condiciones de entrada |
| Estado | `cotizacion-enviada`, `cliente-activo`, `renovacion-proxima`, `no-show`, `no-agendo`, `asesoria-agendada` | Disparadores y salidas de workflows |
| Bot | `lead-caliente`, `presupuesto-bajo`, `escalar-humano` | Las pone el bot (vía «Trigger a Workflow»); `escalar-humano` lo apaga hasta quitarla |
| Respuestas | `confirmo-whatsapp`, `pidio-reagendar`, `no-por-ahora`, `renovo-por-su-cuenta` | Botones de plantillas de WhatsApp y seguimiento de cotización/renovación |
| Instagram | `ig-comenta-<palabra>`, `<palabra>-entregado` | Flujo comentario → DM (ver `meta-ig-whatsapp.md`) |
| Control | `bot-off`, `no-contactar`, `prueba` | Excluir del bot y de envíos; marcar contactos de prueba |

**Las etiquetas son la palanca del bot y de los workflows:**
- El filtro del bot de Conversation AI suele ser «no tiene `bot-off`» y «no tiene `cliente-activo`».
- Las condiciones de salida (goal) de las secuencias se apoyan en etiquetas: `asesoria-agendada` corta el nurture.
- `prueba` permite excluir contactos de prueba de reportes y de envíos masivos.
- No inventes una etiqueta por cada matiz: si ya existe un campo para el dato, usa el campo.

## 3. Campos del contacto

Menú Settings → Custom Fields. Créalos dentro de carpetas para que el agente los encuentre.

**Carpeta «Seguro»**

| Campo | Tipo en GHL | Opciones / nota |
|---|---|---|
| tipo_de_seguro | SINGLE_OPTIONS (Dropdown single) | GMM / Vida / Autos / Retiro |
| para_quien | SINGLE_OPTIONS | Para mí / Pareja / Familia / Empresa |
| edad | NUMERICAL | Edad del asegurado principal |
| presupuesto_mensual | MONETORY | En MXN |
| aseguradora_actual | TEXT | Vacío si no tiene seguro |
| fecha_vencimiento_poliza | DATE | Dispara la renovación |
| numero_poliza | TEXT | Se captura al emitir |
| suma_asegurada | MONETORY | |
| fuente_lead | SINGLE_OPTIONS | Instagram / WhatsApp / Landing / Facebook / Referido / Otro |
| referido_por | TEXT | Nombre de quien lo refirió |
| fecha_ultimo_movimiento | DATE | Para la alerta de 72 h sin movimiento |

**Carpeta «Meta/atribución»** (solo si hay anuncios o sitio propio)

| Campo | Tipo | Query key sugerida |
|---|---|---|
| utm_campaign | TEXT | `utm_campaign` |
| utm_content | TEXT | `utm_content` |
| fbc | TEXT | `fbc` |
| fbp | TEXT | `fbp` |

**Llaves de los campos (importante):**
- GHL genera la llave del nombre. Dentro de una carpeta suele quedar `contact.carpeta__campo` (doble guion bajo).
- **Nunca adivines la llave.** Después de crear el campo, ábrelo y copia su llave real (o léela por API) antes de
  usarla en un mensaje, un webhook o un filtro.
- Cambiar el nombre visible no cambia la llave. Si te equivocaste en el nombre, avisa antes de borrar y recrear:
  se pierden los valores ya guardados.
- MONETORY es la grafía real del tipo en la API (no «MONETARY»).

## 4. Custom values vs campos del contacto

| | Custom value | Campo del contacto |
|---|---|---|
| Qué guarda | Un dato **de la cuenta** (igual para todos) | Un dato **de cada persona** |
| Sintaxis | `{{custom_values.nombre_agente}}` | `{{contact.tipo_de_seguro}}` |
| Dónde | Settings → Custom Values | Settings → Custom Fields |
| Ejemplo | Teléfono del agente, link de su agenda | Edad, fecha de vencimiento de la póliza |

**Error frecuente:** guardar datos de cada contacto (número de póliza, fecha de vencimiento) como custom value. El
valor se pisa con el de la última persona y todos los mensajes salen con el dato equivocado. Si lo encuentras,
crea el campo de contacto, cambia los mensajes a `{{contact.x}}` y propón borrar el custom value (con OK).

**Custom values recomendados:**

| Llave | Contenido |
|---|---|
| nombre_agente | Nombre como firma en los mensajes |
| telefono_agente | Teléfono de contacto |
| whatsapp_agente | Link `https://wa.me/52XXXXXXXXXX` |
| cedula_agente | Cédula o clave de agente (si aplica mostrarla) |
| foto_agente_url | URL pública de su foto |
| aseguradoras_que_maneja | Lista corta en texto |
| link_agenda | Link de reserva del calendario **de esta subcuenta** |
| link_cotizador | Link del formulario «Cotiza tu seguro» **de esta subcuenta** |
| ramos_que_maneja | Ramos que vende, en texto (GMM, Vida, Autos, Retiro) |
| duracion_asesoria | Duración de la asesoría («30 minutos») |
| link_info_gmm / link_info_vida / link_info_autos / link_info_retiro | Opcionales: página o PDF con info de cada ramo que comparte el bot |

- **Llénalos antes de publicar cualquier workflow.** Un custom value vacío produce mensajes con huecos
  («Hola, soy , agenda aquí: »).
- `link_agenda` y `link_cotizador` se copian de Calendars y de Sites → Forms de esta misma cuenta. Si vienen de un
  snapshot, apuntan a la cuenta origen: revísalos siempre.

## 5. Calendario «Asesoría de seguros»

| Parámetro | Valor recomendado |
|---|---|
| Tipo | Round Robin, aunque haya un solo usuario (permite sumar asesores después) |
| Duración | 30 min |
| Colchón entre citas (buffer) | 15 min |
| Aviso mínimo | 2 a 12 h (2 h si el embudo es de anuncio; 12 h si el agente quiere preparar la cita) |
| Ventana de reserva | Pocos días (5 a 14): menos opciones = menos no-shows |
| Ubicación | Google Meet (requiere Google Calendar conectado por el usuario) |
| Invitaciones | Enviar invitación de Google al contacto |
| Disponibilidad | La del usuario en Calendars → My availability |

Detalles de tipos, embebido y campos ocultos: `calendarios-formularios.md`.

## 6. Formulario «Cotiza tu seguro»

| Campo | Tipo | Obligatorio |
|---|---|---|
| Nombre | Nombre | Sí |
| Teléfono | Phone, con +52 | Sí |
| Correo | Email | Sí |
| Tipo de seguro | tipo_de_seguro | Sí |
| Edad, presupuesto, aseguradora actual, vencimiento | Campos de la carpeta «Seguro» | No |
| Consentimiento | Checkbox | Sí |

Texto de consentimiento sugerido: «Acepto el aviso de privacidad y recibir información por WhatsApp y correo». Con
link al aviso de privacidad del agente (LFPDPPP). GHL pone sus textos de consentimiento en inglés: tradúcelos.

## 7. Score A/B/C/D (determinista)

Califica con reglas fijas, evaluadas **en orden: gana la primera regla que coincide**. Así la hoja manual del agente
y el workflow dan siempre la misma letra.

| Orden | Regla | Score | Destino |
|---|---|---|---|
| 1 | Presupuesto mensual vacío o menor al mínimo del producto | D | Nurture / contenido |
| 2 | Póliza vence en 60 días o menos, o no tiene seguro y hay urgencia (embarazo, viaje, crédito) | A | Llamada prioritaria |
| 3 | Decide él mismo y presupuesto suficiente | B | Asesoría normal |
| 4 | Necesita consultarlo con otra persona | C | Asesoría con ambos o nurture |
| 5 | Cualquier otro caso | C | Nurture |

- El mínimo por producto lo define el agente: no lo inventes; pregúntalo.
- Lo que el sistema no puede comprobar se cuenta como cumplido por defecto (y se anota).
- Antes de implementarlo, recorre todas las combinaciones con una tabla o un script para confirmar que ninguna
  regla queda inalcanzable.
- Guarda la letra en un campo `score_lead` (SINGLE_OPTIONS A/B/C/D) y, si el bot la usa, también como etiqueta
  `score-a`… `score-d`.

## 8. Snapshots

| Hecho | Consecuencia |
|---|---|
| El snapshot copia los **valores actuales** de los custom values | Antes de tomarlo, cámbialos a placeholders (`[Tu nombre]`, `[Link de tu agenda]`) y regrésalos después |
| **No** copia conexiones (Instagram, WhatsApp, Google Calendar, Stripe, dominios) | Cada cuenta nueva conecta sus canales |
| Sí copia workflows (con su estado), formularios, calendarios, pipeline, campos, etiquetas, plantillas y bot | Los workflows publicados que dependen de canales marcarán errores hasta conectar |
| Versiones | Nombra `Plantilla seguros – v1 (AAAA-MM-DD)`, `v2`… |
| Cuentas existentes | **Push updates** empuja una versión nueva; revisa qué elementos sobrescribe antes de aplicarlo (verificar en pantalla) |

## 9. Checklist de alta de cuenta nueva

1. [ ] Verificar subcuenta (ID en la URL + nombre en pantalla).
2. [ ] Zona horaria de la cuenta: America/Mexico_City (o la del agente).
3. [ ] Usuario del agente creado, con su Google Calendar conectado desde su propio login.
4. [ ] Pipeline con sus etapas (variante A o B).
5. [ ] Etiquetas de producto, origen, estado y control.
6. [ ] Campos en carpetas; llaves reales anotadas.
7. [ ] Calendario configurado y asignado al usuario; link de reserva probado.
8. [ ] Formulario «Cotiza tu seguro» con consentimiento y teléfono obligatorio.
9. [ ] Custom values llenos; `link_agenda` y `link_cotizador` apuntan a esta cuenta.
10. [ ] Canales: Instagram/Facebook en Settings → Integrations; WhatsApp en Settings → WhatsApp (los conecta el agente).
11. [ ] Plantillas de WhatsApp enviadas a Meta y aprobadas antes de usarlas en workflows.
12. [ ] Workflows en Draft; construidos en el orden de `workflows-seguros.md`.
13. [ ] Prueba de punta a punta con un contacto de prueba del propio agente (etiqueta `prueba`).
14. [ ] Publicar, con OK del agente, uno por uno.
15. [ ] Anotar en el perfil local de la cuenta: IDs de calendario, formulario, pipeline y fecha.
