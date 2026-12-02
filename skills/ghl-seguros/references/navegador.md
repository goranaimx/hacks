# Operar GHL desde el navegador (Claude in Chrome)

Workflows, bot, plantillas de WhatsApp, mapeo de formularios y permisos no se pueden configurar bien por API: se
hacen en la pantalla de GHL. Claude los opera con la extensión **Claude in Chrome**.

## 1. Requisitos

| Requisito | Detalle |
|---|---|
| Navegador | Google Chrome o Microsoft Edge (Edge instala desde la Chrome Web Store). Función en beta |
| Extensión | «Claude» de la Chrome Web Store, versión **1.0.36 o más nueva**, con sesión iniciada en la misma cuenta de Claude |
| Claude Code | Abrir con `claude --chrome`, o escribir `/chrome` y elegir **«Enabled by default»** para no repetirlo |
| Si no conecta | `/chrome` → **Reconnect**; si sigue igual, reiniciar el navegador y Claude Code |
| No funciona | En WSL ni con sesiones autenticadas por API key |
| Documentación | https://code.claude.com/docs/en/chrome |

Si no tienes herramientas `mcp__claude-in-chrome__*` disponibles, detente y explícale al agente estos pasos antes de
seguir.

## 2. Reglas de sesión

- **El agente inicia sesión** en su GHL (app.gohighlevel.com o el dominio de marca blanca de su agencia). Claude
  **nunca escribe contraseñas ni códigos de verificación**. Si aparece el login o la sesión venció, pide que entre
  él y espera.
- Trabaja en **una pestaña nueva propia** y ciérrala al terminar. No uses las pestañas del agente.
- No toques facturación, planes, métodos de pago ni la vista de agencia.

## 3. Verificar la subcuenta (siempre, antes de cambiar algo)

1. **ID exacto en la URL:** `/v2/location/<ID>/…` debe coincidir con el Location ID anotado de la cuenta.
2. **Nombre en pantalla:** el nombre de la subcuenta (arriba a la izquierda o Settings → Business Profile) coincide.

El selector de cuentas **no indica cuál está activa**: no sirve como verificación. Si la vista cambia de cuenta o
vuelve a la de agencia, verifica otra vez. Si una de las dos pruebas falla, no cambies nada.

## 4. Cómo leer GHL

| Problema | Qué hacer |
|---|---|
| Carga lenta | Después de navegar, espera **~5 s** antes de leer o hacer clic |
| Casi todo vive en iframes | Usa captura + `find` / `read_page`; haz clic en el centro de los elementos |
| `get_page_text` no ve tablas | Para listas y tablas usa `read_page` o captura con zoom |
| Rutas que a veces no cargan por URL directa | Si una ruta se queda en blanco, entra **desde el menú** Settings |
| Confirmar un cambio | Nueva captura después de cada acción; no asumas que quedó |

## 5. Rutas útiles

Todas cuelgan de `https://<dominio-ghl>/v2/location/<ID>/`:

| Ruta | Qué es |
|---|---|
| `automation/workflows` | Lista de workflows |
| `settings/custom_values` | Custom values |
| `settings/tags` | Etiquetas |
| `settings/calendars` | Calendarios |
| `settings/integrations/list` | Integraciones (Facebook/Instagram, Google); puede redirigir a `settings/lc-integrations` |
| `settings/integrations/facebook-forms` | Mapeo de formularios de Lead Ads (verificar en su versión) |
| `ai-agents/conversation-ai` | Bot de Conversation AI |
| `settings/staff/team` | Usuarios (My Staff) |
| `settings/company-billing/billing` | Facturación: **no tocar** |
| `settings/fields?tab=field` | Campos del contacto (o menú Settings → Custom Fields) |
| `settings/pipeline` | Pipelines (o menú Settings → Opportunities & Pipelines) |

## 6. Constructor de workflows

| Acción | Cómo |
|---|---|
| Crear | Create workflow → Start from scratch → renombrar arriba (`NN · Qué hace`) |
| Trigger | **Add New Trigger** → elegir → filtros → **Save trigger** |
| Agregar paso | Clic en el **«+»** entre dos acciones → buscar la acción → configurar → **Save action** |
| Guardar el workflow | **Save** arriba a la derecha. *Save action* y *Save trigger* solo guardan el nodo |
| Variables | Al escribir `{{contact.first_name}}` se convierte en chip. Para editar texto junto a un chip: clic, flechas y escribir; amplía el panel para ver el valor completo |
| If/Else | **Borrar un If/Else borra sus ramas** con todo lo que tengan. Antes, captura |
| Formularios en el trigger | Agrégalos **de uno en uno**, comprobando el chip con zoom, sin quitar los existentes |
| Formulario archivado | Deja una **alerta naranja** en el nodo; se quita al reemplazarlo y guardar |
| Duplicar | En la lista, menú **⋮** → Duplicate. Renombra el workflow **y los nodos/ramas** que traen el nombre del original |
| Draft vs Publish | Switch arriba. Publicar requiere OK del agente. Un workflow publicado sigue publicado al guardar cambios |
| Revisar ejecuciones | Pestañas **Execution logs** (paso a paso por contacto) y **Enrollment history** (quién entró y cuándo) |
| Settings del workflow | Re-entry, ventana de envío, zona horaria, goal/stop |

Tras guardar, vuelve a la lista y confirma el estado (Draft / Published) y la fecha de edición.

## 7. Cambios comunes

**Editar un mensaje:** abrir workflow → clic en la acción (Email / WhatsApp / DM) → editar en el panel derecho →
conservar `{{contact.*}}` y `{{custom_values.*}}` → Save action → Save. Si está publicado, aplica a quien llegue a
ese paso desde ahora.

**Nueva palabra clave de Instagram:** duplicar un workflow de palabra clave → cambiar filtro, etiqueta,
`tipo_de_seguro` y textos → renombrar nodos → Draft. Si el producto es nuevo, primero agrega la opción al campo y
crea la etiqueta.

**Cambiar recordatorios de cita:** en el workflow de cita, los pasos *Wait → Event/Appointment time* controlan
cuánto antes sale cada recordatorio.

**Custom value:** Settings → Custom Values → lápiz → pegar → Save. Verifica que no tenga espacios al final (rompen
links).

## 8. Lo que requiere OK explícito del agente

- Publicar un workflow o pasar uno publicado a Draft.
- Enviar cualquier mensaje o meter contactos a un workflow a mano (incluida una prueba que le llegará a alguien).
- Borrar cualquier cosa.
- Poner el bot en Auto-Pilot o conectarle un canal.
- Importar contactos o cambios masivos.
- Crear usuarios o cambiar permisos.

Antes de pedir el OK, di exactamente qué pasará y a quién le llega. Un OK vale para esa acción, no para las
siguientes.

## 9. Atascos

Si llevas **más de 10 minutos** sin avanzar (la página no carga, un modal no cierra, un elemento no responde):
para, toma captura y explícale al agente qué pasa y qué intentaste. No repitas clics a ciegas ni recargues en bucle;
un clic repetido en Save o Publish puede duplicar acciones.

## 10. Al terminar

1. Captura final de lo cambiado (guárdala solo si el agente la pide).
2. Resumen en 3–5 líneas: qué cambió, qué quedó en Draft, qué espera su OK, qué falta (p. ej. «falta conectar
   WhatsApp»).
3. Actualiza el perfil local de la cuenta (IDs, estado de workflows, fecha).
4. Cierra tu pestaña.

## Herramientas del navegador y datos que cuestan trabajo sacar

- Las herramientas `mcp__claude-in-chrome__*` pueden venir **diferidas**: cárgalas todas en una sola llamada de
  ToolSearch (`select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__find,mcp__claude-in-chrome__read_page,mcp__claude-in-chrome__browser_batch,mcp__claude-in-chrome__tabs_close_mcp`).
  Otras herramientas de navegador que no sean de Claude in Chrome no manejan su Chrome.
- **IDs y links sin abrir editores:** el ID del calendario sale en la lista de calendarios (debajo del nombre) y su
  link de reserva con el ícono de compartir/copiar de esa fila; el ID del formulario está en la URL cuando lo abres
  en Sites → Forms (solo abrirlo no cambia nada; no guardes). Los IDs leídos de capturas con zoom se confirman
  copiándolos o por API antes de usarlos (verificar).
- **¿El calendario tiene asignado al agente?** Se ve en la pestaña de equipo/asignación al abrir el calendario;
  revisar sin guardar.
