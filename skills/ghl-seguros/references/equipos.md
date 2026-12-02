# Equipos: usuarios, permisos, reparto de leads y referidos

Para el agente que trabaja con asistentes o con una promotoría/despacho con varios asesores en la misma subcuenta.
Crear usuarios y cambiar permisos es una acción sensible: hazlo solo si el agente lo pide y es admin de su cuenta,
y confirma antes de guardar.

## 1. Usuarios y permisos

**Ruta:** Settings → My Staff → (usuario) Editar → Roles y permisos (Roles & Permissions).

| Decisión | Recomendación |
|---|---|
| Rol | `User` para asesores y asistentes. `Admin` solo para el dueño de la cuenta |
| Solo sus leads | Prender **«Restringir la visibilidad a datos asignados»** (Restrict data visibility to only assigned data) |
| Contraseña | Mínimo **12 caracteres** (GHL lo exige). La define y la comunica el agente; tú no la escribes ni la guardas |
| Copiar permisos | **No uses «Copiar permisos»**: no siempre aplica todo. Pon cada permiso a mano y vuelve a abrir el usuario para comprobar |

**«Solo datos asignados» es UN solo interruptor** por usuario. Cubre a la vez contactos, oportunidades,
conversaciones y calendarios; no existe uno por módulo.

### Perfil estándar de un asesor

| Módulo | Permisos |
|---|---|
| Contacts | Todos (ver y gestionar) |
| Conversations | Prendido (si no, no ve el chat con sus leads) |
| Opportunities | Ver y gestionar, ver valor, acciones masivas. **Crear pipeline: apagado** |
| Calendars | Todos (ver, gestionar citas, configuración, grupos, recursos, preferencias) |
| Todo lo demás | Apagado: pagos, tarjetas de regalo, lealtad, plantillas de WhatsApp, AI Studio, workflows, settings |

Variantes:
- **Asistente que ve todo:** igual, pero con «solo datos asignados» apagado.
- **Gerente de equipo:** agrega Reporting y Workflows en solo lectura (verificar que el permiso de solo lectura
  exista en su versión de GHL).

### Revisar a un usuario

Settings → My Staff → Editar → Roles y permisos. Anota el conteo por módulo que muestra GHL (p. ej. «Calendars
6/6, Contacts 2/2, Conversations 1/1, Opportunities 3/4, resto 0») y compáralo contra el perfil estándar. Errores
comunes: Conversations apagado (el asesor no ve sus chats), Calendars en 0 (no puede atender sus citas), «solo
asignados» apagado (ve los leads de todos).

### Baja de un asesor

1. Reasigna **sus contactos y sus oportunidades** a otro usuario (son dos dueños distintos, ver §3).
2. Quítalo del splitter de reparto o deja su rama en 0 % (ver §2).
3. Quítalo de calendarios Round Robin.
4. Desactiva o borra el usuario (con OK).

## 2. Reparto de leads

### Opción A · Weighted Split en el workflow

En el workflow de entrada (Facebook Lead Ads, formulario), después de crear la oportunidad: acción **Split**
(Weighted / Randomizer) → una rama por asesor → *Assign to user* en cada rama.

| Regla | Detalle |
|---|---|
| Porcentajes | Enteros y que sumen 100 |
| Editar con contactos dentro | **No se puede** cambiar el split mientras haya contactos esperando en el workflow. Hay que borrar el nodo y recrearlo, incluyendo las acciones de cada rama; revisa que no queden nodos huérfanos sin conectar |
| Antes de recrear | Captura de la configuración actual (ramas, %, acciones) |
| Verificación | A los **~3 días**, cuenta el reparto real: leads nuevos del periodo agrupados por `assignedTo` (dueño). Compara contra los % |
| Asesor nuevo | Rama nueva con su *Assign to user*; ajusta los % de los demás |

Cálculo típico: si el reparto sigue presupuesto, % de cada asesor = su presupuesto ÷ presupuesto total, redondeado
a entero y ajustando el último para que sume 100.

### Opción B · Por UTM o conjunto de anuncios, sin splitter

Cada asesor tiene su propio conjunto de anuncios (por zona o por producto). El workflow lee `utm_campaign` /
`utm_content` o el nombre del conjunto (campo de atribución) y asigna con If/Else.

- **No renombres los conjuntos de anuncios** una vez en uso: el If/Else compara texto. Si cambia lo que el nombre
  describe, anótalo en otro lado y deja el nombre igual.
- Más predecible que el split, pero requiere un conjunto por asesor.

### Opción C · Round Robin del calendario

Si el lead agenda directo, el calendario Round Robin asigna la cita al asesor disponible. La cita queda con dueño,
pero el **contacto y la oportunidad no necesariamente**: agrega en el workflow de cita *Assign to user* = usuario de
la cita (verificar la opción «assign contact to appointment owner» en el calendario).

## 3. Dueño del contacto ≠ dueño de la oportunidad

| Objeto | Campo | Quién lo usa |
|---|---|---|
| Contacto | `assignedTo` del contacto | «Solo datos asignados» en contactos y conversaciones |
| Oportunidad | `assignedTo` de la oportunidad | Kanban, reportes de pipeline y visibilidad de oportunidades |

- Son independientes: asignar el contacto no asigna su oportunidad, y viceversa.
- Al reasignar (baja de asesor, corrección de reparto) **cambia ambos**. Si solo cambias uno, el asesor ve el
  contacto pero no la oportunidad (o al revés).
- En la auditoría, cuenta oportunidades cuyo dueño no coincide con el del contacto.

## 4. Programa de referidos

| Pieza | Configuración |
|---|---|
| Link compartido | Un formulario o calendario con parámetro `?ref=<clave-del-asesor>` o un formulario por asesor |
| Campo «Referido por» | `referido_por` (TEXT) en el contacto, llenado por campo oculto o por el asesor |
| Etiquetas | `referido` (siempre) + `referido-de-<asesor>` (p. ej. `referido-de-laura`) |
| Oportunidad | Nombre: `{{contact.name}} – {{contact.tipo_de_seguro}} – ref. <quien>`; detalle en una nota |
| Workflow | Form Submitted (referidos) → etiquetas → oportunidad → asignar al asesor que refirió → aviso interno |

Reglas:
- **No reasignes contactos que ya son de otro asesor.** Si el referido ya existía (mismo correo o teléfono), avisa
  al agente y deja que él decida.
- Los datos extra (quién refirió, promoción, comentario) van en el **nombre de la oportunidad y en una nota**, no en
  el nombre del contacto: el nombre del contacto se usa en los mensajes («Hola {{contact.first_name}}»).
- Para clientes que refieren: tras Póliza emitida, el workflow 07 pide referidos; quien llegue con su nombre en
  `referido_por` se etiqueta `referido` y se notifica al agente para agradecer.

## 5. Checklist de equipo

1. [ ] Cada asesor con rol `User`, perfil estándar y «solo datos asignados» según corresponda.
2. [ ] Cada asesor conectó su Google Calendar desde su login.
3. [ ] Reparto definido (split, UTM o Round Robin) y documentado con sus %.
4. [ ] Verificación del reparto real a los ~3 días.
5. [ ] Contactos y oportunidades con el mismo dueño.
6. [ ] Referidos: campo, etiquetas y workflow probados con un contacto de prueba.
