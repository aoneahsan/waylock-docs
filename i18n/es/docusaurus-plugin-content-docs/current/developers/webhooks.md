---
id: webhooks
title: Webhooks de Waylock
description: "Todos los eventos que Waylock puede enviar, con ejemplos, cómo comprobar la firma de Standard Webhooks, los reintentos y cómo pausar o quitar una dirección."
sidebar_label: Webhooks
sidebar_position: 5
slug: /developers/webhooks
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Webhooks

<GuideByline path="/guide/developers/webhooks/" />

**Waylock envía un mensaje firmado a tu dirección cuando pasa algo, como una parada marcada como entregada.** Tu sistema comprueba la firma y luego busca lo que necesita con una [clave de acceso](./access-keys.md). Las direcciones se agregan en [Otras apps](https://waylock.aoneahsan.com/account/apps), en **Webhooks**.

## Agregar una dirección {/* #adding-an-address */}

1. Elige **Agregar una dirección**.
2. Escribe una dirección `https://` completa en el puerto 443 u 8443, sin usuario ni contraseña dentro, como `https://hooks.your-depot.co.uk/waylock`.
3. Agrega una nota si quieres y, en **Enviar cuando**, elige al menos un evento.
4. Deja **Incluir lo que se escribió** desactivado, a menos que tu sistema necesite los pocos valores que agrega (mira [más abajo](#include-what-was-written)).
5. Copia el secreto de firma. Empieza con `whsec_` y, como una clave, solo se muestra otra vez dentro de los diez minutos de haber iniciado sesión.

Waylock solo envía a direcciones públicas. Se rechaza una dirección dentro de una red privada, en los propios dominios de Waylock o en Supabase.

## Cómo es un mensaje {/* #what-a-message-looks-like */}

Cada mensaje es un `POST` con un cuerpo JSON:

```http
POST /waylock HTTP/1.1
Host: hooks.your-depot.co.uk
Content-Type: application/json
User-Agent: Waylock-Webhooks/1.0
webhook-id: msg_5f0c9e2a7d4b4c1e9a3f6b8d2e1c0a97
webhook-timestamp: 1795262340
webhook-signature: v1,8tC2E4IKZaHvrmiNT9dVPWEs66ahjoxXaNmcQiUv9nk=

{"type":"stop.delivered","timestamp":"2026-11-21T11:59:00.412Z","data":{"id":"0b9d4f6e-3c2a-4e71-8f5d-9a1b2c3d4e5f","kind":"stop","occurred_at":"2026-11-21T11:59:00.412Z"}}
```

`data` lleva el `id` del registro, su `kind` y `occurred_at`. Nada más, a menos que marques **Incluir lo que se escribió**. Las coordenadas nunca viajan en un mensaje, con esa casilla o sin ella.

`webhook-id` es el mismo en cada reintento y cuando eliges **Enviar otra vez**, para que tu sistema pueda ignorar una copia que ya tenga.

## Eventos {/* #events */}

| Evento | Se envía cuando | `data.kind` | `data.id` es |
|---|---|---|---|
| `place.saved` | Se guarda un lugar | `place` | el lugar |
| `place.updated` | Cambia un lugar guardado | `place` | el lugar |
| `place.removed` | Se elimina un lugar guardado | `place` | el lugar |
| `route.planned` | Se crea un plan de ruta | `route` | el plan de ruta |
| `route.started` | Empieza un plan de ruta (`status` pasa a `active`) | `route` | el plan de ruta |
| `route.updated` | Cambia cualquier otra cosa de un plan de ruta, incluso si se archiva | `route` | el plan de ruta |
| `route.finished` | Termina un plan de ruta (`status` pasa a `completed`) | `route` | el plan de ruta |
| `route.deleted` | Se elimina un plan de ruta | `route` | el plan de ruta |
| `stop.delivered` | Una parada pendiente se marca como entregada | `stop` | la parada |
| `stop.failed` | Una parada pendiente se marca como fallida | `stop` | la parada |
| `stop.skipped` | Se omite una parada pendiente | `stop` | la parada |
| `household.member_joined` | Alguien se une a tu grupo familiar, o tú te unes a uno | `household` | el grupo familiar |
| `household.member_left` | Alguien sale de tu grupo familiar, o tú sales de uno | `household` | el grupo familiar |
| `plan.changed` | Cambia tu plan | `plan` | el registro del plan |
| `webhook.test` | Eliges **Enviar una prueba** | | |

Los eventos se envían por cambios hechos en cualquier parte: en la app, en el sitio web, con una clave o por un asistente. Un evento de grupo familiar llega al titular del grupo y a la persona de la que trata, y nunca dice quién entró o salió.

Un mensaje breve, como se envía cada evento de forma predeterminada:

```json
{"type":"route.started","timestamp":"2026-11-21T06:52:17.204Z","data":{"id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","kind":"route","occurred_at":"2026-11-21T06:52:17.204Z"}}
```

```json
{"type":"household.member_joined","timestamp":"2026-11-21T18:03:41.930Z","data":{"id":"e71a4c9b-0d2f-4b86-a3e5-9c1d7f2b6a04","kind":"household","occurred_at":"2026-11-21T18:03:41.930Z"}}
```

```json
{"type":"plan.changed","timestamp":"2026-11-21T09:15:02.118Z","data":{"id":"3b8e1f5a-6c2d-4a97-b0e4-d5f9a2c7e183","kind":"plan","occurred_at":"2026-11-21T09:15:02.118Z"}}
```

El mensaje de prueba:

```json
{"type":"webhook.test","timestamp":"2026-11-21T10:30:00.000Z","data":{"message":"Test event"}}
```

### Incluir lo que se escribió {/* #include-what-was-written */}

Con la casilla marcada en una dirección, sus mensajes agregan unos pocos valores:

| Parte | Se agrega |
|---|---|
| Lugares | `label` |
| Planes de ruta | `route_kind` (`simple`, `delivery` o `trip`) y `status` |
| Paradas | `plan_id`, `seq` y `status` |
| Grupos familiares, plan | Nada |

```json
{"type":"stop.failed","timestamp":"2026-11-21T12:41:09.655Z","data":{"id":"c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37","kind":"stop","occurred_at":"2026-11-21T12:41:09.655Z","plan_id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","seq":4,"status":"failed"}}
```

```json
{"type":"place.saved","timestamp":"2026-11-21T08:02:33.071Z","data":{"id":"9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70","kind":"place","occurred_at":"2026-11-21T08:02:33.071Z","label":"Depot gate B"}}
```

Nunca coordenadas, ID de lugares de Google, puntos de inicio o fin, las posiciones fijas de una parada, notas o fotos de paquetes, un correo ni el nombre de otra persona. Para cualquier otra cosa, busca el registro con una clave.

## Comprobar la firma {/* #checking-the-signature */}

Waylock firma cada mensaje según <NewTabLink href="https://www.standardwebhooks.com/" rel="noopener noreferrer nofollow">Standard Webhooks</NewTabLink>. El texto firmado es `webhook-id`, un punto, `webhook-timestamp`, un punto y el cuerpo sin procesar, exactamente como se recibió. La firma es el HMAC-SHA256 de ese texto, con la parte de tu secreto que va después de `whsec_`, decodificada de base64, como clave; luego se codifica en base64 y lleva el prefijo `v1,`. `webhook-signature` puede traer más de una, separadas por espacios, mientras se reemplaza un secreto; acepta el mensaje si alguna coincide.

Comprueba el cuerpo sin procesar, nunca un JSON que hayas leído y vuelto a escribir, y rechaza una marca de tiempo a más de cinco minutos de la hora actual.

### Node {/* #node */}

```js
import {createHmac, timingSafeEqual} from 'node:crypto';

/** True when a Waylock delivery is genuine and recent. `rawBody` is the exact text received. */
export function verifyWaylock(rawBody, headers, secret, now = Math.floor(Date.now() / 1000)) {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  const signatures = headers['webhook-signature'];
  if (!id || !timestamp || !signatures) return false;
  if (Math.abs(now - Number(timestamp)) > 300) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${rawBody}`).digest();
  return signatures.split(' ').some(part => {
    const [version, value] = part.split(',');
    if (version !== 'v1' || !value) return false;
    const given = Buffer.from(value, 'base64');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
```

### Python {/* #python */}

```python
import base64, hashlib, hmac, time

def verify_waylock(raw_body: bytes, headers, secret: str, now=None) -> bool:
    """True when a Waylock delivery is genuine and recent. raw_body is the exact bytes received."""
    msg_id = headers.get("webhook-id")
    timestamp = headers.get("webhook-timestamp")
    signatures = headers.get("webhook-signature")
    if not msg_id or not timestamp or not signatures:
        return False
    now = int(time.time()) if now is None else now
    if abs(now - int(timestamp)) > 300:
        return False
    key = base64.b64decode(secret.removeprefix("whsec_"))
    signed = f"{msg_id}.{timestamp}.".encode() + raw_body
    expected = base64.b64encode(hmac.new(key, signed, hashlib.sha256).digest()).decode()
    for part in signatures.split(" "):
        version, _, value = part.partition(",")
        if version == "v1" and hmac.compare_digest(value, expected):
            return True
    return False
```

### Un mensaje para probar {/* #a-message-to-test-against */}

Las dos funciones de arriba devuelven verdadero para el [mensaje que se mostró antes](#what-a-message-looks-like), con `now` en `1795262340` y este secreto de ejemplo:

```text
whsec_d2F5bG9jay1kb2NzLXNhbXBsZS1zaWduaW5nLXNlY3JldC0zMmIh
```

No firma nada real. Cambia un solo carácter del cuerpo y las dos devuelven falso.

## Respuestas y reintentos {/* #answering-and-retries */}

Responde con cualquier `2xx` en menos de 10 segundos. Cualquier otra cosa, o ninguna respuesta, es un intento fallido. Waylock lo intenta otra vez después de 5 segundos, 5 minutos, 30 minutos, 2 horas, 5 horas, 10 horas y 10 horas: ocho intentos en total, a lo largo de poco más de 27 horas. Si respondes `410 Gone`, Waylock desactiva la dirección de inmediato.

Waylock desactiva una dirección que falla durante cinco días. Su fila dice **Desactivada por Waylock**; corrige la dirección y elige **Volver a activar**.

El **Registro de envíos** de cada dirección muestra cada mensaje, la respuesta y el número de intento, con la hora del próximo. **Enviar otra vez** reenvía uno con el mismo `webhook-id`.

## Reemplazar el secreto {/* #replacing-the-secret */}

Elige **Reemplazar secreto**. Durante las 24 horas siguientes, cada mensaje lleva dos firmas, una de cada secreto, para que tu sistema pueda cambiar sin perder ningún mensaje. Después, solo firma el secreto nuevo.

## Pausar o quitar una dirección {/* #pausing-or-removing-an-address */}

- **Pausar** la detiene. Mientras esté en pausa no se envía nada ni se pone nada en cola. **Volver a activar** envía los eventos nuevos desde ese momento.
- **Quitar**, y presionar otra vez, elimina la dirección. Ya no se le envía nada.

Gratis permite 3 direcciones de webhook a la vez, Pro 20 y Familia 40.
