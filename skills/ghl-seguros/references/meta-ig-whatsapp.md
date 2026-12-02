# Instagram, Facebook y WhatsApp en HighLevel

Conexión de los canales de Meta, comentario → DM, palabras clave por DM y plantillas de WhatsApp.
Textos listos: `contenido/instagram-palabras-clave.md` y `contenido/whatsapp-plantillas.md`.

> Las reglas de Meta mandan sobre cualquier workflow. Lo marcado «verificar» se confirma en la UI
> de la cuenta o en la documentación de Meta del momento.

## 1. Conectar Instagram y Facebook

Ruta: Settings › Integrations › Facebook & Instagram › Connect (verificar ruta; a veces está en
Settings › Social o en Conversations).

1. El Instagram debe ser **cuenta profesional** (empresa o creador) **ligada a una página de
   Facebook**.
2. Inicia sesión con el Facebook que administra esa página y concede **todos** los permisos,
   incluidos mensajes y comentarios.
3. En la app de Instagram: Configuración › Mensajes y respuestas › Herramientas conectadas ›
   **Permitir acceso a mensajes** encendido.
4. Verifica que lleguen DMs a Conversations y que el Instagram aparezca en Social Planner.

Si llegan DMs pero no comentarios, reconecta y revisa permisos de comentarios.

## 2. Conectar WhatsApp

Ruta: Settings › WhatsApp.

| Paso | Detalle |
|---|---|
| Suscripción | WhatsApp de LeadConnector: la pantalla de Settings → WhatsApp muestra un botón de pago y suscripción antes de conectar (costo mensual por subcuenta más el costo por conversación de Meta). Quién lo paga lo decide el agente o su agencia: no lo actives tú ni des precios |
| Embedded Signup | Con un número que **no esté activo en la app de WhatsApp** (ni normal ni Business). Si el agente usa su número personal, hay que migrarlo o usar otro |
| Nombre para mostrar | Parecido al nombre del negocio, o Meta lo rechaza |
| Verificación del negocio en Meta | Sin verificar, Meta limita cuántas conversaciones nuevas inicia el negocio al día |
| Método de pago | En la subcuenta; sin tarjeta, los mensajes de pago pueden no salir («Payment method is missing») |

**Teléfonos:**
- Teléfono **obligatorio** en formularios y calendarios, con **México (+52) por defecto**. Si no,
  aparecen ladas de otro país y WhatsApp no llega.
- Antes de cada paso de WhatsApp: If/Else «Phone is not empty» → si está vacío, correo de respaldo.
- Espera que ~5–10 % de envíos fallen por DND o números sin WhatsApp. Revisa los logs.

## 3. Comentario → DM en Instagram

### Reglas de Meta que no se saltan

| Regla | Consecuencia en el diseño |
|---|---|
| Un comentario permite **UN solo DM privado**, dentro de los **7 días** siguientes | No hay segundo DM si no contesta |
| El DM privado **no abre** la conversación | Los DMs de seguimiento no se entregan |
| La ventana de 24 h se abre cuando la persona **responde o toca un botón** | El contenido (link) va **después** de un botón |
| Después de 24 h sin respuesta, IG ya no deja escribir | Seguimiento por WhatsApp (plantilla) o correo |

### Trigger

«Instagram – Comment(s) on a post» (verificar nombre exacto):

| Filtro | Valor |
|---|---|
| Page is | La cuenta del agente |
| Post type | Published post o anuncio |
| **Post is** | El reel o anuncio específico. El selector muestra caption y fecha, no el shortcode: identifícalo así y **anótalo** |
| Contains phrase | La palabra en minúsculas (no distingue mayúsculas). Agrega variantes con y sin acento |
| Track first level comments only | Encendido |

- **Un trigger por publicación.** Cada anuncio nuevo necesita su propio trigger. El ID del post de
  un anuncio es el `effective_instagram_media_id` de su creativo (Graph API de Meta).
- Si «Post is» filtra al post propio, una palabra común no choca con otros workflows.

### Flujo

```
Comentario con la palabra
 → Guard: si ya tiene la etiqueta «<palabra>-entregado», termina
 → Respuesta pública al comentario (Randomizer con 3 textos)
 → Etiqueta ig-comenta-<palabra>
 → DM privado (Reply to comment via DM) con botón «Mándamelo» → Wait for reply 1440 min
     ├─ Toca el botón → DM con el link + pregunta abierta → etiqueta <palabra>-entregado
     │    → el bot toma la conversación si contesta
     └─ Timeout → If/Else: ¿tiene teléfono? → plantilla de WhatsApp
                           ¿tiene correo? → correo
                           ninguno → fin (o tarea al agente)
```

- La respuesta pública rota entre 3 textos: si siempre es idéntica, Instagram puede marcarla
  como spam.
- Sin chequeo de «te sigue»: GHL no tiene esa condición.
- **Al duplicar un workflow**, renombra el workflow, los nodos y las ramas que traen el nombre del
  molde, y cambia «Post is» y la palabra.
- «Save action» guarda el nodo; el botón **Save** de arriba guarda el workflow. Publicar manda
  mensajes reales: pide el «sí» del agente.

### Probar

1. Comenta la palabra desde otra cuenta.
2. Toca el botón y revisa link y etiquetas.
3. Para no esperar, baja las esperas a 2 min, revisa y **regrésalas**.
4. Revisa **Execution logs** el primer día.

## 4. Palabras clave por DM

- El trigger «Customer replied / Instagram DM» con filtro de palabra **no se dispara** si el primer
  mensaje no es la palabra («hola, ¿cuánto cuesta el de gastos médicos?»).
- Cubre preguntas sin palabra clave: el bot responde todo lo que no active una palabra, o un
  workflow de «cualquier primer DM» con ramas por contenido. Revisa semanalmente los DMs que no
  dispararon nada.
- Un DM entrante sí abre la ventana de 24 h: ahí puedes mandar el link directo, sin botón.

## 5. Plantillas de WhatsApp

**Fuera de 24 h solo plantillas aprobadas por Meta.** Los snippets de Conversaciones **no sirven**
para mensajes iniciados por el negocio fuera de la ventana.

Ruta: Settings › WhatsApp › Templates. Idioma: **Spanish (MEX) / `es_MX`**. Meta tarda de minutos
a 24 h.

### Categorías

| Categoría | Para qué | Costo y permiso |
|---|---|---|
| Utility | Confirmaciones, recordatorios, avisos de una cuenta o trámite que el contacto ya tiene | Más barata |
| Marketing | Seguimiento comercial, referidos, cumpleaños, cualquier promoción | Más cara; requiere opt-in |

Meta **reclasifica** a Marketing una Utility que empuja contenido o venta. Acéptalo o reescribe
sin el empuje.

### Reglas de rechazo

- No empezar ni terminar con variable (termina con texto, no con `{{2}}.`).
- No dos variables seguidas: `{{1}} {{2}}` se rechaza; pon palabras entre ellas.
- Variables numeradas en orden, sin saltos.
- Sin links acortados; solo dominios propios completos.
- Sin MAYÚSCULAS sostenidas ni exceso de signos.
- Sin promoción en Utility.
- Rechazada → ajusta el texto y reenvía con nombre nuevo (`seg_confirmacion_cita_v2`). Anota cuál
  quedó viva.

### Variables (mapeo en GHL)

| Meta | GHL |
|---|---|
| `{{1}}` nombre | `{{contact.first_name}}` |
| fecha | `{{appointment.only_start_date}}` |
| hora | `{{appointment.only_start_time}}` |
| enlace de la llamada | `{{appointment.meeting_location}}` |
| agente | `{{custom_values.nombre_agente}}` |
| campos de póliza | `{{contact.numero_poliza}}`, `{{contact.fecha_vencimiento_poliza}}` |

Al crearlas, Meta pide un ejemplo por variable: usa datos ficticios.

### Botones

- **Respuesta rápida** («Confirmo», «Necesito reagendar»): al tocarlos se abre la ventana de 24 h.
  En el workflow: «Wait for reply» con ramas por botón; ahí ya puedes mandar texto libre
  (por ejemplo `{{appointment.reschedule_link}}`). Otra respuesta → notificación al agente.
- **URL dinámica:** `https://<dominio-del-agente>/<ruta>?c={{1}}` con `{{1}}` = `{{contact.id}}`
  si la página necesita saber quién entró. El dominio va fijo; solo el final es variable.
- Escribe el link también en el texto cuando el botón sea la única vía (hay quien no ve botones).

### Las 10 plantillas de seguros

| Nombre | Categoría | Cuándo |
|---|---|---|
| `seg_confirmacion_cita` | Utility | Al agendar |
| `seg_recordatorio_24h` | Utility | 24 h antes |
| `seg_recordatorio_1h` | Utility | 1 h antes |
| `seg_cotizacion_d1` | Utility (puede pasar a Marketing) | 1 día después de mandar cotización |
| `seg_cotizacion_d3` | Marketing | Día 3 |
| `seg_cotizacion_d7` | Marketing | Día 7 |
| `seg_cotizacion_d14` | Marketing | Día 14, cierre |
| `seg_referidos` | Marketing | 30 días después de emitir la póliza |
| `seg_renovacion_30d` | Utility | 30 días antes del vencimiento |
| `seg_cumpleanos` | Marketing | Cumpleaños del contacto |

Texto, variables y botones: `contenido/whatsapp-plantillas.md`.

## 6. Checklist antes de publicar un workflow de Meta

- [ ] Canal conectado y probado con un contacto propio.
- [ ] «Post is» o palabra clave correctos y anotados.
- [ ] Guard de etiqueta para no mandar dos veces.
- [ ] Nada de texto libre fuera de 24 h; plantillas aprobadas donde haga falta.
- [ ] If/Else de teléfono antes de WhatsApp, con correo de respaldo.
- [ ] Salidas: si agenda, se vuelve cliente o pide no recibir más, sale del workflow.
- [ ] «Sí» del agente para publicar.
