# Plantillas de conexión a GHL

Archivos de ejemplo **sin secretos** para conectar Claude Code a la subcuenta del agente. Detalle completo en `../references/mcp.md` y `../references/private-integrations.md`.

| Archivo de ejemplo | Cópialo como | Lleva secretos |
|---|---|---|
| `mcp.json.example` | `<carpeta>/.mcp.json` | **Sí** (el PIT) |
| `settings.local.json.example` | `<carpeta>/.claude/settings.local.json` | No |
| `settings.json.operador.example` | `<carpeta>/.claude/settings.json` | No (guardarraíles: bloquea borrados, cambios masivos, workflows y SMS; pide confirmación para enviar correos y crear o editar contactos) |

## Pasos

1. Primero el `.gitignore` de la carpeta:
   ```
   .mcp.json
   .env
   .env.*
   .claude/settings.local.json
   logs/
   ```
2. Copia `mcp.json.example` a `.mcp.json` y reemplaza `<TU_PIT>` y `<TU_LOCATION_ID>`. Pega el token directo en el archivo, nunca en el chat.
3. Copia `settings.local.json.example` a `.claude/settings.local.json`. La clave es `enabledMcpjsonServers` (no `enabledMcpServers`).
4. Modo operador: copia también `settings.json.operador.example` a `.claude/settings.json`.
5. Reinicia Claude Code en esa carpeta y verifica con `get_location` que el nombre de la subcuenta es el correcto.

Requiere Node.js 20+ (`npx`). Si el token se filtra: Settings → Private Integrations → *Rotate and expire this token now*.
