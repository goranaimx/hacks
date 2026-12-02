# Webhooks y Meta Conversions API (avanzado)

Para el agente que tiene **sitio propio** (Next.js, WordPress con backend, etc.) y quiere que GHL hable con su
servidor, o mandar a Meta las citas y ventas que ocurren en GHL. Si no hay sitio ni desarrollador, no empieces por
aquí: los workflows nativos cubren casi todo.

Nunca pegues tokens, secretos ni API keys en el chat, en commits ni en archivos versionados. Van en variables de
entorno del servidor y en el header del webhook dentro de GHL.

## 1. GHL recibe: Inbound Webhook

| Hecho | Detalle |
|---|---|
| Dónde | Es un **trigger de workflow** («Inbound Webhook»). **No** está en Settings → Integrations |
| Uno por evento | Un workflow con Inbound Webhook por cada tipo de evento (pago, alta, registro). No mezcles |
| URL | GHL la genera al crear el trigger; es secreta en la práctica: no la publiques |
| Mapeo | Manda una petición de prueba, luego en el trigger elige el contacto por correo/teléfono y mapea campos |
| Ejemplo | Stripe → tu servidor → POST al Inbound Webhook → workflow pone `cliente-activo` y mueve a Ganado |

## 2. GHL envía: acciones «Webhook» y «Custom Webhook»

| Acción | Cómo llega el cuerpo |
|---|---|
| **Webhook** | Manda el estándar de GHL (contacto, `calendar`, `location`…) y tus **Custom Data anidados en `customData`** |
| **Custom Webhook** | Tú defines método, headers y cuerpo; tus llaves llegan **en la raíz** del JSON |

**Tu servidor debe aceptar las dos formas.** Aplana `customData` a la raíz y acepta también las llaves del estándar
(`contact.*`, `calendar.appointmentId`, `calendar.id`):

```ts
type Json = Record<string, unknown>;
const obj = (v: unknown): Json => (v && typeof v === "object" ? (v as Json) : {});
const primero = (...vals: unknown[]) =>
  vals.find((v) => typeof v === "string" && v.trim() !== "") as string | undefined;

export function aplanarGhl(body: unknown) {
  const raiz = obj(body);
  const r = { ...raiz, ...obj(raiz.customData) };   // customData gana si se repite
  const contacto = obj(r.contact);
  const cal = obj(r.calendar);
  return {
    contactId: primero(r.contact_id, contacto.id),
    email: primero(r.email, contacto.email),
    phone: primero(r.phone, contacto.phone),
    appointmentId: primero(r.appointment_id, r.appointmentId, cal.appointmentId, cal.id),
    eventId: primero(r.event_id),
  };
}
```

### Seguridad del endpoint

| Regla | Cómo |
|---|---|
| Secreto compartido | Header propio (p. ej. `x-webhook-secret`) en la acción. Si la acción no deja headers, `?secret=` en la URL |
| Comparación en tiempo constante | `crypto.timingSafeEqual` sobre buffers de igual longitud; nunca `===` |
| Respuestas | 401 secreto malo, 400 cuerpo inválido, 200 si ya se procesó, 502 si falla el tercero |
| Validar IDs | Formato esperado (alfanumérico, longitud acotada) antes de usarlos en URLs o consultas |
| Idempotencia | GHL puede reintentar y los workflows con re-entry pueden repetir: usa el ID del evento (cita, oportunidad) como llave y no proceses dos veces |
| Logs | Sin datos personales en claro (ni correo ni teléfono); registra IDs y códigos de estado |
| Variables | Sin secreto o sin token configurado, responde 200 con `skipped` y regístralo; no tumbes el workflow |

```ts
import { timingSafeEqual } from "node:crypto";
export function secretoValido(recibido: string | null, esperado: string): boolean {
  if (!recibido || !esperado) return false;
  const a = Buffer.from(recibido), b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}
```

## 3. Meta Conversions API (CAPI)

Objetivo: que Meta optimice por **citas** y **ventas**, no solo por clics o formularios.

| Momento en GHL | Evento CAPI | event_id | action_source |
|---|---|---|---|
| Customer Booked Appointment | `Schedule` + `Lead` | `cita_<uuid>` / `lead_<uuid>` del campo oculto; si no hay, `cita_<appointmentId>` | `website` con `event_source_url` (si hay user agent); si no, `other` |
| Oportunidad pasa a Ganado | `Purchase` | `purchase_opp_<opportunityId>` | `phone_call` |
| Pago en línea (Stripe) | `Purchase` | `purchase_<checkout_session_id>` | `website` |

### user_data

| Parámetro | Tratamiento |
|---|---|
| `em` | minúsculas, sin espacios → SHA-256 |
| `ph` | solo dígitos; teléfono MX de 10 dígitos → anteponer `52` → SHA-256 |
| `fn`, `ln` | minúsculas, sin espacios extra → SHA-256 |
| `country` | `mx` → SHA-256 |
| `external_id` | ID del contacto de GHL → SHA-256 |
| `fbc`, `fbp` | **Sin hash**, tal cual (`fb.1.<ms>.<fbclid>`) |
| `client_user_agent` | **Sin hash**. Obligatorio para `action_source = website` |
| `client_ip_address` | Sin hash, si lo tienes |

### Deduplicación con el píxel

1. El sitio genera `cita_<uuid>` una vez por sesión.
2. Lo pasa al calendario como parámetro `meta_event_id` (**nunca** `event_id`: GHL lo reserva y da 404) y lo guarda
   en un campo oculto del contacto (ver `calendarios-formularios.md`).
3. Al recibir `set-sticky-contacts` del widget, el píxel dispara `fbq('track','Schedule',{…},{eventID})`: el
   `eventID` va como **cuarto argumento**, no dentro de los datos.
4. El workflow de cita manda al servidor el mismo valor (`{{contact.<llave_real_del_campo>}}`) y el servidor lo usa
   como `event_id` del `Schedule`.
5. Meta cuenta uno solo (columna «Deduplicado» en Events Manager).

`fbc` sale de la cookie `_fbc` o se arma con el `fbclid` de la URL: `fb.1.<timestamp_ms>.<fbclid>`. `fbp` lo pone
el píxel en `_fbp`; solo se lee. Ambos viajan como campos ocultos igual que el event_id.

### Purchase al cerrar en llamada

Workflow: Pipeline Stage Changed → Ganado → acción Webhook con Custom Data `opportunity_id`
(`{{opportunity.id}}`), `value` (valor de la oportunidad), `fbc`, `fbp`, `client_user_agent`.
- `event_id = purchase_opp_<id>`: mover dos veces a Ganado no cuenta doble.
- Valor vacío → usa la prima anual estimada que defina el agente (pregúntala; no inventes).
- Si la venta ya entró por pago en línea, no la mandes otra vez.

### Probar

1. Events Manager → Probar eventos → copia el **test event code**.
2. Ponlo como variable de entorno del servidor (o Custom Data `test_event_code`) y haz una reserva de prueba.
3. Deben aparecer `Schedule` y `Lead` (y uno solo si el píxel también disparó).
4. **Quita el test event code al terminar**: con él, los eventos no cuentan para optimización.
5. Prueba directa del endpoint:

```bash
curl -X POST "https://<tu-sitio>/api/meta/cita-agendada" \
  -H "x-webhook-secret: $WEBHOOK_SECRET" -H "content-type: application/json" \
  -d '{"appointment_id":"prueba_0001","email":"prueba@ejemplo.test","phone":"5500000000","contact_id":"c1"}'
```

## 4. Stripe → GHL → CAPI

```
Stripe checkout.session.completed
  └─> tu servidor (verifica firma de Stripe, idempotente por session id)
        ├─> CAPI Purchase (event_id purchase_<session_id>)
        └─> POST al Inbound Webhook de GHL (correo, teléfono, producto)
              └─> workflow: Add Tag cliente-activo → oportunidad a Ganado → bienvenida
```

- Guarda `fbc`, `fbp`, user agent e IP en la metadata de la sesión de Stripe al crearla, para usarlos en el Purchase.
- Un error de Meta se registra y no tumba el webhook de Stripe.

## 5. Checklist

1. [ ] Secreto en variable de entorno y en el header de la acción; comparación en tiempo constante.
2. [ ] Servidor acepta `customData` anidado y raíz, `contact.*` y `calendar.appointmentId`.
3. [ ] Handlers idempotentes por ID de cita / oportunidad / sesión.
4. [ ] Campos ocultos (`fbc`, `fbp`, `meta_event_id`, user agent, UTM) con query keys correctas y llaves reales en el cuerpo.
5. [ ] Schedule deduplicado en Probar eventos; test code retirado.
6. [ ] Purchase de Ganado con `purchase_opp_<id>` y `phone_call`.

Documentación: https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/customer-information-parameters
