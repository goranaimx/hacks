# Conectar Claude Code a la subcuenta por MCP

Hay dos caminos. Elige uno por carpeta y no mezcles: dos servidores apuntando a subcuentas distintas en la misma sesión es la forma más rápida de escribir en la cuenta equivocada.

| | Opción A: servidor comunitario (local, PIT) | Opción B: MCP oficial de HighLevel (remoto) |
|---|---|---|
| Qué es | Paquete npm que corre en la máquina y llama a la API v2 | Servidor alojado por HighLevel en `services.leadconnectorhq.com` |
| Autenticación | PIT de la subcuenta + Location ID en `env` | OAuth (inicio de sesión en HighLevel) en el endpoint v2; PIT en el endpoint original |
| Herramientas | ~250 herramientas con nombre (`get_contact`, `search_opportunities`, ...) | 4 herramientas genéricas: `list_locations`, `search_operations`, `describe_operation`, `execute_operation` |
| Guardarraíles por herramienta | Sí: `deny`/`ask` por nombre de herramienta | Difícil: todo pasa por `execute_operation` |
| Requiere | Node.js 20+ y `npx` | Nada local |
| Probado en este flujo | Sí | Documentado; **verificar** en la cuenta del agente |

Recomendación: **Opción A** para el operador del día a día (permite bloquear borrados y envíos por herramienta). Opción B cuando el agente no quiere manejar tokens o necesita operaciones que el comunitario no trae (Conversation AI, KB).

## Opción A: servidor comunitario con PIT

### 1. `.mcp.json` en la raíz de la carpeta del proyecto

```json
{
  "mcpServers": {
    "gohighlevel": {
      "command": "npx",
      "args": ["-y", "@iflow-mcp/mastanley13-gohighlevel-mcp"],
      "env": {
        "GHL_API_KEY": "<TU_PIT>",
        "GHL_LOCATION_ID": "<TU_LOCATION_ID>"
      }
    }
  }
}
```

- Si ya hay otros servidores en `mcpServers`, agrega solo la clave `gohighlevel`; no borres los demás.
- El PIT es de la **subcuenta** (ver `private-integrations.md`).
- Agrega `.mcp.json` al `.gitignore` antes de crear el archivo.

### 2. Habilitarlo en `.claude/settings.local.json`

```json
{
  "enableAllProjectMcpServers": true,
  "enabledMcpjsonServers": ["gohighlevel"]
}
```

- La clave correcta es **`enabledMcpjsonServers`**. `enabledMcpServers` es un error conocido: Claude Code la ignora y el servidor nunca carga.
- Si el archivo ya existe, agrega las claves sin borrar las demás.

### 3. Reiniciar Claude Code

Claude Code lee `.mcp.json` al iniciar. Cierra la sesión y ábrela de nuevo **en esa carpeta**. Si pregunta si confías en el servidor `gohighlevel`, acepta.

### 4. Verificar a qué subcuenta quedó conectado

Llama `mcp__gohighlevel__get_location` con el Location ID. Muestra al agente el **nombre** de la subcuenta y pídele que confirme que es la suya.

Haz esta verificación:
- Al conectar por primera vez.
- Al inicio de cada sesión en la que vayas a escribir.
- Siempre que trabajes en una máquina con varias carpetas o varios clientes.

Si `get_location` falla:

| Síntoma | Causa probable | Arreglo |
|---|---|---|
| No existen herramientas `mcp__gohighlevel__*` | No se reinició, o la clave de settings está mal | Revisa `enabledMcpjsonServers` y reinicia |
| `npx` no encontrado | Falta Node.js | Instala Node LTS (20+) |
| 401 | Scope faltante (`locations.readonly`) o token mal pegado | Agrega el scope o vuelve a pegar el token |
| 403 | Token de otra subcuenta | Pide el PIT de la subcuenta correcta |

### Limitaciones conocidas del servidor comunitario

- **No actualiza plantillas de correo**: `update_email_template` falla con 422 porque no manda `updatedBy`. Usa la API directa (`POST /emails/builder/data`, ver `api.md`), con OK del agente.
- No crea pipelines ni workflows (la API tampoco).
- No cubre Conversation AI ni Knowledge Base (**verificar** según la versión del paquete).
- Algunas herramientas piden `locationId` en cada llamada aunque esté en `env`: pásalo siempre igual al de `env`.
- `update_calendar` sirve para renombrar y ajustar calendarios; cambiar el tipo no.

## Guardarraíles para modo operador

Pon esto en `.claude/settings.json` de la carpeta (este sí se puede versionar porque no lleva secretos). `deny` bloquea la herramienta; `ask` obliga a confirmar cada uso.

```json
{
  "enableAllProjectMcpServers": true,
  "enabledMcpjsonServers": ["gohighlevel"],
  "permissions": {
    "deny": [
      "mcp__gohighlevel__delete_contact",
      "mcp__gohighlevel__delete_contact_note",
      "mcp__gohighlevel__delete_contact_task",
      "mcp__gohighlevel__delete_conversation",
      "mcp__gohighlevel__delete_opportunity",
      "mcp__gohighlevel__delete_location_tag",
      "mcp__gohighlevel__bulk_update_contact_tags",
      "mcp__gohighlevel__bulk_update_contact_business",
      "mcp__gohighlevel__add_contact_to_workflow",
      "mcp__gohighlevel__remove_contact_from_workflow",
      "mcp__gohighlevel__add_contact_to_campaign",
      "mcp__gohighlevel__remove_contact_from_campaign",
      "mcp__gohighlevel__remove_contact_from_all_campaigns",
      "mcp__gohighlevel__send_sms",
      "mcp__gohighlevel__add_inbound_message",
      "mcp__gohighlevel__add_outbound_call"
    ],
    "ask": [
      "mcp__gohighlevel__send_email",
      "mcp__gohighlevel__create_conversation",
      "mcp__gohighlevel__update_contact",
      "mcp__gohighlevel__upsert_contact",
      "mcp__gohighlevel__create_contact"
    ]
  }
}
```

Por qué cada grupo:

| Grupo | Motivo |
|---|---|
| Borrados | No hay papelera ni deshacer en la API |
| `bulk_update_*` | Un error toca cientos de contactos de golpe |
| Workflows y campañas | Meter a alguien a un workflow dispara mensajes reales a clientes |
| `send_sms` | Cobra saldo y llega al celular del cliente; mejor desde la UI o con plantilla |
| `add_inbound_message`, `add_outbound_call` | Inventan historial en la conversación |
| `ask` en envíos y altas | El agente ve el texto exacto y el destinatario antes |

Además de los permisos, en el `CLAUDE.md` de la carpeta deja estas reglas:
1. Antes de mandar cualquier mensaje: texto exacto, canal y destinatario, y espera un "sí". Uno por vez.
2. Cambios en lote (más de 5 registros): muestra la lista y pide confirmación.
3. No sacar datos personales de clientes fuera de GHL sin que el agente lo pida.
4. No tocar el bot de Conversation AI, sus workflows ni la KB salvo que el agente lo pida explícitamente.

## Opción B: MCP oficial de HighLevel

HighLevel publica un servidor MCP remoto (transporte HTTP "streamable"). Hoy (dic 2026) documenta dos variantes:

### B1. Endpoint v2 por cliente, con OAuth (el recomendado por HighLevel)

| Cliente | URL |
|---|---|
| Claude Code, Claude.ai, Cowork | `https://services.leadconnectorhq.com/mcp/anthropic/v2` |
| ChatGPT / Codex | `https://services.leadconnectorhq.com/mcp/openai/v2/` |
| Cursor | `https://services.leadconnectorhq.com/mcp/cursor/v2` |

Configuración en Claude Code:

```bash
claude mcp add --transport http highlevel https://services.leadconnectorhq.com/mcp/anthropic/v2
```

o en `.mcp.json`:

```json
{
  "mcpServers": {
    "highlevel": {
      "type": "http",
      "url": "https://services.leadconnectorhq.com/mcp/anthropic/v2"
    }
  }
}
```

- La primera vez abre el navegador: el agente inicia sesión en HighLevel, elige la(s) subcuenta(s) y aprueba permisos. No hay token que copiar ni rotar.
- Cada conexión queda ligada a las subcuentas que se eligieron en ese consentimiento. Para permisos nuevos hay que desconectar y volver a conectar.
- Herramientas: `list_locations` (qué subcuentas ve), `search_operations` (buscar la operación), `describe_operation` (requisitos, scopes y ejemplo), `execute_operation` (ejecuta o previsualiza). HighLevel reporta más de 600 operaciones en ~38–40 dominios, incluidas Conversation AI y KB.
- Verificación equivalente a `get_location`: llama `list_locations` y confirma con el agente el nombre de la subcuenta antes de escribir.
- Guardarraíles: como todo pasa por `execute_operation`, pon `"ask": ["mcp__highlevel__execute_operation"]` en `.claude/settings.json` para confirmar cada ejecución. La previsualización de `execute_operation` no garantiza que la acción vaya a funcionar.
- Marca blanca: el inicio de sesión es el de HighLevel; si el agente entra por el dominio de su agencia, **verificar** que su usuario funcione en la pantalla de consentimiento.

### B2. Endpoint original con PIT

HighLevel mantiene el endpoint original `https://services.leadconnectorhq.com/mcp/`, que acepta PIT y expone un subconjunto limitado de operaciones. Configuración habitual (nombres de headers: **verificar** en la doc vigente):

```json
{
  "mcpServers": {
    "highlevel": {
      "type": "http",
      "url": "https://services.leadconnectorhq.com/mcp/",
      "headers": {
        "Authorization": "Bearer <TU_PIT>",
        "locationId": "<TU_LOCATION_ID>"
      }
    }
  }
}
```

Mismo tratamiento del secreto que en la Opción A (`.gitignore`, nunca en chat).

### Fuentes

- Doc de desarrolladores, MCP: https://marketplace.gohighlevel.com/docs/other/mcp
- Ayuda de HighLevel, configurar el MCP (modificado 15 nov 2026): https://help.gohighlevel.com/support/solutions/articles/155000005741-how-to-setup-and-use-the-highlevel-mcp-server
- MCP para Anthropic, scopes ampliados (menciona el endpoint original con PIT): https://help.gohighlevel.com/support/solutions/articles/155000008391-highlevel-mcp-for-anthropic-increased-scopes

## Checklist de conexión

- [ ] `.gitignore` con `.mcp.json`, `.env*`, `.claude/settings.local.json`, `logs/`.
- [ ] PIT de **subcuenta** con los scopes del caso.
- [ ] `.mcp.json` con `<TU_PIT>` y `<TU_LOCATION_ID>` reemplazados.
- [ ] `settings.local.json` con `enabledMcpjsonServers`.
- [ ] `settings.json` con guardarraíles si es modo operador.
- [ ] Reinicio de Claude Code.
- [ ] `get_location` (o `list_locations`) muestra el nombre correcto y el agente lo confirma.
