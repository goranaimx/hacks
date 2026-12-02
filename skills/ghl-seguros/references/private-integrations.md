# Private Integration Token (PIT)

## Qué es

Un **Private Integration Token** es una llave estática que da acceso a la API v2 de HighLevel con los permisos (scopes) que elijas. Sustituye a las viejas "API keys" v1. Se usa en el header `Authorization: Bearer <PIT>` junto con el header `Version`.

- Empieza con `pit-` seguido de un UUID.
- **Se muestra una sola vez** al crearlo. Si no se copió, hay que rotarlo.
- No expira solo: dura hasta que alguien lo rota o borra la integración.
- Editar nombre, descripción o scopes **no cambia el token**: el mismo valor sigue sirviendo con los permisos nuevos.
- Comparte límites con la subcuenta: 100 peticiones por 10 s por integración y un presupuesto diario de 200,000 compartido entre todos los PIT de esa subcuenta.

## PIT de subcuenta vs PIT de agencia

| | PIT de subcuenta | PIT de agencia |
|---|---|---|
| Dónde se crea | Dentro de la subcuenta: Settings → Private Integrations | En la vista de agencia: Settings → Private Integrations |
| Sirve para | Todo lo que pasa **dentro** de esa subcuenta: contactos, oportunidades, calendarios, tags, custom fields y values, conversaciones, Conversation AI, KB | Nivel agencia: leer la empresa, buscar y **crear subcuentas** (`POST /locations/`, requiere plan Agency Pro), snapshots, SaaS |
| No sirve para | Otras subcuentas ni nada de agencia | **Configurar dentro de una subcuenta**: los endpoints de tags, custom fields, custom values, calendarios, Conversation AI y KB piden token de subcuenta. Tampoco puede cambiarse por un token de subcuenta (`/oauth/locationToken` exige OAuth de agencia) |
| Para el agente de seguros | **Este es el que necesitas** | No lo pidas ni lo uses |

Si alguien te da un PIT de agencia para "configurar la cuenta del agente", explícale que no sirve para eso y que hace falta uno creado dentro de la subcuenta.

## Cómo crearlo (solo por UI)

No existe endpoint para crear PITs. Lo crea una persona con rol de administrador.

1. Entra a la subcuenta del agente (en app.gohighlevel.com o en el dominio marca blanca de su agencia).
2. Menú inferior izquierdo: **Settings** (Configuración).
3. Busca **Private Integrations** / **Integraciones privadas** (suele estar bajo *Other Settings*).
   - Si no aparece: revisa **Settings → Labs** y activa Private Integrations, o pídele a la agencia que te dé permiso (la agencia puede restringirlo por usuario en Team → Roles & Permissions).
4. **Create new Integration** / **Crear nueva integración**.
5. Nombre claro: p. ej. `Claude - lectura` o `Claude - operador`. Descripción: para qué es y quién la usa.
6. Elige **solo** los scopes del caso (tabla abajo). Menos es mejor.
7. **Create** → copia el token **en ese momento** y pégalo directo en el `.mcp.json` o en la variable de entorno local. No lo mandes por chat.
8. Copia también el **Location ID**: está en la URL (`.../v2/location/<LOCATION_ID>/...`) y en Settings → Business Profile.

## Scopes recomendados por caso

Nombres exactos según la documentación oficial de scopes. Si un scope no aparece en la pantalla de tu cuenta, anótalo como **verificar** y sigue con los demás.

### A. Solo lectura (reportes, auditorías, "¿cómo va mi pipeline?")

```
contacts.readonly
opportunities.readonly
calendars.readonly
calendars/events.readonly
conversations.readonly
conversations/message.readonly
locations.readonly
locations/tags.readonly
locations/customFields.readonly
locations/customValues.readonly
workflows.readonly
forms.readonly
users.readonly
```

Opcionales: `emails/builder.readonly`, `conversation-ai.readonly`, `surveys.readonly`, `payments/transactions.readonly`.

### B. Operador con escritura acotada (día a día del agente)

Todo lo de A, más:

```
contacts.write
opportunities.write
calendars/events.write
conversations.write
conversations/message.write
```

Combínalo con los guardarraíles de `.claude/settings.json` (ver `mcp.md`): el token permite enviar mensajes, pero Claude pide confirmación antes de cada envío.

### C. Configuración de plantilla (montar la cuenta: tags, campos, calendario, bot)

Todo lo de A, más:

```
locations/tags.write
locations/customFields.write
locations/customValues.write
calendars.write
calendars/events.write
emails/builder.write
conversation-ai.readonly
conversation-ai.write
```

Knowledge Base: los endpoints de `/knowledge-bases/` no declaran scope propio en el spec público (**verificar** en la pantalla de scopes: puede aparecer como `knowledge-bases.*` o ir incluido en Conversation AI).

Después de montar la plantilla, **quita los `.write` de configuración** o rota a un PIT tipo B.

## Errores de autenticación: qué significan

| Respuesta | Significa | Qué hacer |
|---|---|---|
| **401** `Unauthorized` / "The token is not authorized for this scope" | Falta el scope de esa operación. Ejemplo típico: el token tiene `contacts.write` pero no `contacts.readonly`, y un `GET /contacts/{id}` da 401 | Agrega el scope en la UI (el token no cambia) y reintenta |
| **401** con token mal pegado | Token incompleto, con espacios o rotado | Revisa que empiece con `pit-` y no tenga saltos de línea |
| **403** | El token es de **otra subcuenta** o no tiene acceso a ese `locationId` | Verifica el Location ID. **No busques otro token** en carpetas o archivos: pide al agente el correcto |
| **403** "error code: 1010" (HTML de Cloudflare) | Falta el header `User-Agent` | Agrega `User-Agent`. No es problema del token |
| **422** | El token está bien; el cuerpo de la petición no | Revisa el payload (ver `gotchas.md`) |

Regla: **un 401 se arregla con scopes; un 403 se arregla con la subcuenta correcta**. Nunca "pruebes" con otros tokens que encuentres en la máquina.

## Dónde guardarlo

| Sí | No |
|---|---|
| `.mcp.json` del proyecto, en `env` | En el chat con Claude |
| Variable de entorno local (`GHL_API_KEY`) en un `.env` local | En commits, aunque el repo sea privado |
| Gestor de contraseñas del agente | En notas, documentos compartidos, Drive, Slack, WhatsApp |
| | En el `CLAUDE.md`, en memorias o en logs |

Obligatorio en el `.gitignore` del proyecto:

```
.mcp.json
.env
.env.*
.claude/settings.local.json
logs/
```

Si vas a compartir la carpeta, comparte `.mcp.json.example` con `<TU_PIT>`, nunca el real.

Si el agente pega el token en el chat por error: no lo repitas, no lo guardes en ningún archivo distinto del `.mcp.json`/`.env`, y recomiéndale rotarlo.

## Rotación

HighLevel recomienda rotar cada 90 días. En Settings → Private Integrations → la integración:

| Caso | Botón | Efecto |
|---|---|---|
| Rotación de rutina | **Rotate and expire this token later** | Token nuevo; el viejo sigue vivo 7 días. Se puede *Cancel rotation* o *Expire now* |
| Se filtró (chat, commit, captura, equipo perdido) | **Rotate and expire this token now** | El viejo muere al instante. Pega el nuevo en `.mcp.json` y reinicia Claude Code |
| Ya no se usa | Borrar la integración | Revoca todo |

Si se filtró en un commit: rotar primero, limpiar el historial después. Borrar el archivo no basta.

## Cómo explicárselo al agente de seguros

Usa este texto, adaptándolo:

> **¿Qué es?** Es una llave digital que le das a Claude para que entre a tu CRM de GoHighLevel. Funciona como darle a un asistente una copia de la llave de tu oficina, pero tú decides a qué cajones puede entrar.
>
> **¿Para qué sirve?** Para que yo pueda consultar tus prospectos, mover tarjetas del pipeline, ver tus citas, poner etiquetas y notas, y avisarte qué falta, sin que tengas que darme tu usuario y contraseña.
>
> **¿Qué riesgos tiene?** Quien tenga la llave puede hacer lo que sus permisos digan en tu cuenta: ver datos de tus clientes o mandar mensajes. Por eso:
> - No la mandes por WhatsApp, correo ni la pegues en este chat.
> - Se guarda solo en un archivo de tu computadora que no se comparte.
> - Si crees que alguien más la tiene, la cancelas en un clic y sacas otra.
>
> **¿Qué permisos le doy?**
> - Si solo quieres reportes: **solo lectura**.
> - Si quieres que te ayude con el día a día (etiquetas, notas, mover prospectos, agendar): **lectura + escritura de contactos, oportunidades, citas y conversaciones**. Yo siempre te enseño el mensaje antes de enviarlo a un cliente y no mando nada sin tu "sí".
> - Para montar tu cuenta (campos, calendario, bot): permisos de configuración **por un rato**; al terminar los quitamos.
>
> **¿Cómo la creo?** Configuración → Integraciones privadas → Crear nueva integración → nombre "Claude" → marca los permisos que te diga → Crear → copia la llave y pégala donde te indique (no en el chat).

Datos de tus clientes (pólizas, salud, teléfonos) son datos personales sensibles bajo la LFPDPPP: recuérdale que la llave da acceso a todo eso y que tú no los sacas de GHL salvo que él lo pida para su trabajo.
