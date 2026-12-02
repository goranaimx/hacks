# Conversation AI y Knowledge Base

Cómo configurar, probar y mantener el bot de IA de HighLevel (AI Agents › Conversation AI) y su
Knowledge Base (KB). El prompt de seguros listo para adaptar está en `bot-seguros-prompt.md`; los
textos para pegar, en `contenido/bot-ia.md`.

> HighLevel cambia esta pantalla seguido. Lo marcado «verificar» se confirma en la UI de la cuenta
> antes de darlo por hecho, y lo que veas ahí gana sobre este archivo.

## 1. Antes de tocar nada

1. **Anota el modo actual** del bot (Off / Suggestive / Auto-Pilot) y en qué canales está. No
   asumas el que diga la documentación de la cuenta: ha habido bots en Auto-Pilot que el documento
   daba por Suggestive.
2. **Respalda el prompt vivo** en un archivo con fecha (`prompt-AAAA-MM-DD.txt`). Por API:
   `GET /conversation-ai/agents/{agentId}` (scope de Conversation AI; verificar nombre exacto).
3. **Un solo editor a la vez.** Cierra otras pestañas del mismo agente: una pestaña vieja abierta
   que guarda después revierte el prompt sin avisar.
4. Pregunta al agente de seguros qué quiere que haga el bot (ver §9: ¿cotiza o no?).

## 2. Modos

| Modo | Qué hace | Para qué sirve |
|---|---|---|
| Off | No contesta | Bot en construcción o pausado |
| Suggestive | Propone la respuesta; un humano la manda | Primera semana o tras un cambio grande (verificar que exista en la cuenta) |
| Auto-Pilot | Contesta solo | Operación normal |

- Imágenes, notas de voz y el **widget de prueba** solo funcionan en Auto-Pilot.
- El widget de prueba («Test your agent») **crea contactos reales y dispara handovers reales**:
  notificaciones al equipo, etiquetas y workflows. Usa nombres de prueba obvios y avisa al agente.
- Entre casos de prueba usa **Reset conversation**, sobre todo después de un handover.

## 3. Ajustes del agente

| Ajuste | Recomendado | Por qué |
|---|---|---|
| Wait time before responding | ~3 s | Junta mensajes seguidos en una sola respuesta |
| Max messages per conversation | 15–25 | Cada mensaje de IA cuesta; un loop no debe quemar saldo |
| Sleep when a human replies | Encendido | Que el bot no hable encima del agente |
| Reactivate after | X horas (8–24) | Decide con el agente; si no, el bot se queda callado para siempre |
| Responder a imágenes / voz | Según canal; solo Auto-Pilot | Verificar costo |
| Goodbye detection / Stop bot por despedida | **Apagado** | Se dispara con un «gracias» a media plática y duerme al bot |
| Auto Followup del bot | **Apagado** si un workflow hace el nurture | Si no, el lead recibe dos seguimientos |
| Horario | Deploy › Schedule › Working hours | Solo prende o apaga; no cambia a Suggestive fuera de horario |

**Canales y filtros (Deploy).** Por canal se filtra por etiquetas: «incluye» y «no tiene».
- Excluye siempre: `bot-off`, `cliente-activo`, `escalar-humano`.
- Si el bot solo debe atender leads de anuncio, exige la etiqueta de origen que pone el workflow
  de entrada.
- **Verificar** que varias condiciones «no tiene etiqueta» se combinen con Y: prueba con un
  contacto propio que tenga solo una de ellas.
- **No conectes los comentarios** de posts ni anuncios al bot: la mayoría es ruido (emojis,
  etiquetas a amigos). Los comentarios los maneja un workflow (ver `meta-ig-whatsapp.md`).

## 4. El prompt

La UI actual tiene **un solo campo de prompt**: las pestañas viejas (Personality, Intent,
Additional Information) se fusionaron (verificar en la cuenta; las guías viejas todavía las
describen). Hay un contador de palabras.

### Pegar un prompt largo
El editor es TipTap/ProseMirror. Pegar a mano rompe saltos de línea. Con el navegador:

```js
const lines = PROMPT.split('\n');
const html = lines.map(l => `<p>${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</p>`).join('');
document.querySelector('.ai-prompt-editor__prosemirror').editor.commands.setContent(html);
```

Un `<p>` por línea. Después revisa el **contador de palabras** contra el archivo y da **Save**.

### Variables en el prompt
- Escríbelas con el botón de variables de la UI. Si la UI marca **«Unrecognized variable»**, no
  guarda. Ha pasado con campos personalizados del contacto: el bot no los lee.
- Un `{{ }}` literal (por ejemplo en un ejemplo de formato) también bloquea el guardado.
- `{{custom_values.*}}` en el prompt: verificar que guarde. Si no, escribe el dato en texto plano.
- Consecuencia: el bot **no ve** el estatus de la póliza ni campos propios. Nunca debe decir
  «ya revisé tu póliza».

### Reglas de redacción que sí funcionan

| Regla | Detalle |
|---|---|
| Ejemplos «Mal / Bien» | El modelo ignora «no digas X» si no ve un ejemplo. Cada regla importante lleva uno |
| Bloque INQUEBRANTABLES arriba | 5–7 reglas numeradas, con «si tu respuesta rompe una, reescríbela» |
| Texto plano | Sin Markdown: los `*asteriscos*` salen literales en Instagram. Sin listas ni guiones en las respuestas |
| Una pregunta por mensaje | Y no todos los mensajes tienen que cerrar con pregunta |
| Tono casual (opcional) | Preguntas solo con «?» de cierre, sin «¿». Se siente escrito a mano |
| Textos literales | Precio, handover, «¿eres bot?»: frase fija que se copia tal cual |
| Autocomprobación final | Lista corta que el bot revisa antes de mandar cada mensaje |
| Género neutro | Nada de «interesada», «lista», «amigo», «bella» |

**Frases de bot prohibidas:** «Con gusto te ayudo», «Estoy aquí para ayudarte», «¡Excelente
pregunta!», «¡Perfecto!», «Entiendo perfectamente», «Como asistente virtual», «No dudes en
contactarme», «Quedo atento», «Cualquier cosa me dices», «Es muy común», «Mucha gente…».

**«¿Eres bot?»:** no lo niega y **nunca dice ser humano**. Responde que es el asistente del
equipo y ofrece pasar con una persona. Si insiste o pide persona → handover sin retener.

## 5. Acciones

| Acción | Uso en seguros | Ojo |
|---|---|---|
| Appointment Booking | Agendar la asesoría | **No pasa por el formulario del calendario**: el prompt debe pedir el correo antes de agendar. Apunta la acción al calendario correcto |
| Contact Info / «AI sets field value» | Guardar tipo de seguro, edad, presupuesto, aseguradora actual | Usa campos con **valores fijos** (dropdown) para que el dato sea filtrable |
| Trigger a Workflow | Etiquetar y avisar de forma confiable | Apunta a workflows **sin trigger propio** («Lead caliente», «Presupuesto bajo») |
| Human Handover | Traspaso a humano | Ver abajo |
| Stop Bot | Solo si hay un caso claro | Apaga la detección de despedidas |
| Auto Followup | Apagado si hay workflow de nurture | — |

**Agenda dentro del prompt:** ofrecer **exactamente 2 horarios reales** del calendario, nunca
citas a menos de 2 h, pedir correo, luego WhatsApp, agendar y confirmar en un mensaje.

**Human Handover:**
- Se dispara **por intención desde el primer mensaje**, sin esperar a que el bot junte datos. Los
  datos que hagan falta se piden **dentro del mensaje final** del handover (≈130 caracteres entra;
  ≈230 no).
- Los escenarios fijos («pide humano», «no resolvió») traen el trigger bloqueado: solo se edita el
  mensaje.
- El modal tiene una pestaña por escenario: **Save en cada pestaña** antes de cambiar.
- Tras el handover el bot queda apagado para ese contacto **hasta quitar la etiqueta**
  (`escalar-humano` o la que ponga la acción). Que un workflow avise al agente.

## 6. Knowledge Base

| Regla | Detalle |
|---|---|
| Mínima | Solo lo que el bot necesita para calificar, agendar y pasar casos |
| Única fuente de verdad | Si el prompt y la KB dicen cosas distintas, gana la KB y el bot se confunde |
| Escrita como el bot la dirá | Frases cortas, sin Markdown, de tú |
| «POR CONFIRMAR» | Lo que no sepas se marca así; el bot lo dice y pasa el caso. No inventes |
| Web crawler apagado | Hasta que la web y la KB digan lo mismo |
| Tablas CSV para catálogos | Encabezados sin espacios ni acentos (`aseguradora`, `ramo`, `link_info`) |
| Links | En el prompt: «copia el link exacto de la tabla, nunca armes uno». Si no, inventa URLs |
| Límites | Máx. 15 KB por subcuenta; ~7 por agente (verificar en la UI) |
| Pestañas | FAQ (pares cortos), Tables (CSV), Rich Text, File Upload, Web Crawler |

Nada de condiciones generales completas, cláusulas ni PDFs de aseguradoras: el bot no debe
interpretar pólizas.

## 7. Proceso de cambio

1. Respaldo del prompt vivo con fecha.
2. Edita en el archivo local, no en la UI.
3. Pega (§4), revisa el contador, **Save**.
4. Diff del prompt vivo (`GET /conversation-ai/agents/{id}`) contra el archivo: deben coincidir.
5. Corre la **batería fija** de pruebas (en `bot-seguros-prompt.md` §8) con Reset entre casos.
6. Anota en la **bitácora de aprendizajes** (fecha · qué falló · regla nueva). Antes de cada cambio,
   léela.
7. Si cambias de modelo, repite la batería completa.

**Modelo:** GPT 4.1 se retira en diciembre de 2026 (verificar fecha en la cuenta). Usa el modelo
que GHL marque como recomendado y vuelve a probar todo: el tono cambia entre modelos.

## 8. Ventana de 24 h

WhatsApp, Instagram y Messenger solo permiten texto libre dentro de las 24 h desde el último
mensaje del contacto.
- Seguimiento de IA o de workflow: máximo a las **~23 h**.
- Después, solo plantillas aprobadas de WhatsApp (ver `meta-ig-whatsapp.md`) o correo.
- No diseñes seguimientos de texto libre a 48 o 72 h en IG/Messenger: no se entregan.

## 9. Decisión con el agente: ¿el bot cotiza?

| Opción | Pro | Contra |
|---|---|---|
| No cotiza (recomendado en seguros) | Sin riesgo de dar primas equivocadas | El lead espera a un humano; si tarda horas, se enfría |
| Da rangos orientativos de una tabla aprobada | Responde al momento | Riesgo regulatorio y de expectativa; exige tabla mantenida |

Si no cotiza: respuesta literal al precio + oferta de asesoría + acción «Lead caliente» que avise
al agente al momento. Mide cuánto tarda el humano en contestar.

## 10. Auditoría de conversaciones (fallas típicas)

Revisa 20–50 conversaciones reales cada semana al inicio:

| Falla | Arreglo |
|---|---|
| Interpreta mal mensajes con faltas («ya la pide ver») | Ejemplo Mal/Bien con faltas reales |
| Propone horario a menos de 2 h | Regla + ejemplo; revisa el aviso mínimo del calendario |
| Pierde la agenda tras una pregunta lateral | «Contesta breve y en el MISMO mensaje retoma donde ibas» |
| Menciona un link sin mandarlo («¿te abre el link?») | «Si hablas del link, el link va en ese mismo mensaje» |
| Dos preguntas en un mensaje / tono de bot | Ejemplos Mal/Bien + autocomprobación |
| Detección de despedida corta la plática | Apágala |
| Humanos escribiendo en hilos del bot con otra identidad | Guion para el equipo; el bot se duerme al escribir un humano |
| Mensajes sin leer y leads calientes sin humano | Notificación de «Lead caliente» y revisión diaria de la bandeja |
| Primer mensaje sin palabra clave no dispara nada | Cubrir preguntas abiertas (ver `meta-ig-whatsapp.md` §4) |
| Doble confirmación (bot + workflow) | Que solo uno confirme |

Entrega hallazgos con ejemplo literal, causa y cambio propuesto; no edites el prompt sin el «sí»
del agente.
