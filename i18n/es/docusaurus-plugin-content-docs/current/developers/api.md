---
id: api
title: La API de Waylock
description: "La API REST de Waylock: URL base, encabezado Authorization, formato de respuesta, errores, páginas con cursor, límites y cada recurso con un ejemplo en curl."
sidebar_label: La API
sidebar_position: 3
slug: /developers/api
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# La API de Waylock

<GuideByline path="/guide/developers/api/" />

**La API de Waylock es una API REST con JSON para tus propios lugares, planes de ruta, paradas y pedidos de parada del viaje.** Cada pedido lleva una [clave de acceso](./access-keys.md) y va a una sola URL base:

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1
```

El [documento OpenAPI](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json) describe cada dirección y cada campo, y se genera a partir de la misma lista de campos que sirve la API. No necesita clave, y también hay una [copia en Markdown](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.md). Los ejemplos de abajo definen primero dos variables de la terminal:

```bash
export WAYLOCK_API="https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1"
export WAYLOCK_KEY="wl_pat_…"   # from Other apps → Access keys
```

## Firmar los pedidos {/* #signing-requests */}

Envía la clave como token bearer:

```bash
curl "$WAYLOCK_API/routes" -H "Authorization: Bearer $WAYLOCK_KEY"
```

Un pedido actúa en tu nombre. Ve las filas que tú ves en Waylock, en las partes que marcaste para la clave, y nada de otra persona. La API también acepta el token de inicio de sesión de un asistente que conectaste, aunque los asistentes normalmente entran por [MCP](./assistants.md).

Los cuerpos son JSON con `Content-Type: application/json`, de hasta 64 KB. Un campo que el recurso no incluye se rechaza, nunca se ignora.

## Qué vuelve {/* #what-comes-back */}

Un registro vuelve dentro de `data`:

```json
{ "data": { "id": "9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70", "label": "Depot gate B", "source": "manual" } }
```

Una lista vuelve por páginas, con `meta`:

```json
{ "data": [ { "id": "…" }, { "id": "…" } ], "meta": { "next_cursor": "eyJyIjoi…", "limit": 20 } }
```

Al crear, la respuesta es `201` con el registro nuevo. Al eliminar, la respuesta es `204` sin cuerpo, o `202` cuando lo pidió un asistente (mira [Eliminar](#deleting)).

## Errores {/* #errors */}

Todos los errores tienen la misma forma. `message` es una frase que puedes mostrarle a una persona; incluye `correlation_id` cuando nos escribas.

```json
{
  "error": {
    "code": "scope_required",
    "message": "This credential needs the stops:write permission.",
    "details": { "scope": "stops:write" },
    "correlation_id": "req_3f9a1c07d2e84b65"
  }
}
```

| Estado | `code` | Cuándo |
|---|---|---|
| 400 | `invalid_request` | Falta un campo, no se permite o tiene una forma incorrecta (`details.issues` enumera cada uno), el cuerpo no es JSON, un registro vinculado no es tuyo o un cursor ya venció |
| 401 | `invalid_token` | No hay clave, o la clave es incorrecta, venció o se quitó |
| 403 | `scope_required` | La clave no tiene marcada esta casilla. `details.scope` nombra la que hace falta |
| 404 | `not_found` | No hay nada con ese ID en tu cuenta, incluidos el ID de otra persona y uno mal formado |
| 405 | `method_not_allowed` | La dirección existe, pero no para este método, como un `POST` a `/households` |
| 409 | `conflict` | Una regla de viaje rechazó el cambio, como una parada nueva en un plan de ruta terminado. `message` dice cuál |
| 413 | `payload_too_large` | El cuerpo pasa de 64 KB |
| 429 | `rate_limited` | Demasiados pedidos. Espera los segundos que indica `Retry-After` |
| 500 | `internal` | Algo salió mal de nuestro lado |

## Páginas de resultados {/* #pages-of-results */}

Las listas devuelven 20 registros, a menos que pidas entre 1 y 50 con `limit`. Cuando hay más, `meta.next_cursor` trae un cursor; envíalo de vuelta como `cursor` con la misma consulta. Cuando es `null`, ya los tienes todos.

```bash
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50&cursor=eyJyIjoi…" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
```

Un cursor dura 15 minutos y solo sirve para la consulta que lo creó. Después, empieza otra vez sin él. Más abajo, cada lista nombra sus órdenes en `sort` y sus filtros como `field.eq=value`.

## Límites de pedidos {/* #rate-limits */}

- **120 pedidos por minuto** para cada clave o asistente.
- **Pedidos por día** para ti, sumando todas las claves y los asistentes: 5,000 en Gratis, 50,000 en Pro, 100,000 en Familia. El día vuelve a empezar a la medianoche UTC.

Las respuestas llevan `RateLimit-Limit`, `RateLimit-Remaining` y `RateLimit-Reset` (segundos hasta que vuelve a empezar el más ajustado de los dos límites). Un `429` agrega `Retry-After`. Los pedidos rechazados también cuentan, así que un ciclo de reintentos muy seguido te mantiene rechazado.

## Eliminar {/* #deleting */}

Con una clave que tiene marcado **Eliminar**, un `DELETE` elimina el registro de inmediato y responde `204`.

Cuando un asistente pide eliminar algo, nada se elimina enseguida. La API responde `202`:

```json
{
  "data": {
    "status": "pending_confirmation",
    "confirm_url": "https://waylock.aoneahsan.com/developers/confirm/2d7c9e14-5a3b-4f86-8e0d-b1c4a7f3e952",
    "expires_at": "2026-11-21T10:22:00.000Z"
  }
}
```

La persona abre el enlace, ve lo que se pidió eliminar y elige **Eliminar** o **Conservar**. A los 10 minutos el pedido termina y no se elimina nada. Más detalles en [Asistentes](./assistants.md#deletes-wait-for-your-yes).

## Ubicaciones {/* #locations */}

`origin`, `destination`, el `place_snapshot` de una parada y el `chosen_place` de un pedido del viaje son ubicaciones con el formato propio de la app: un lugar de Google o un pin tuyo.

```json
{ "kind": "google_place", "placeId": "ChIJdd4hrwug2EcRmSrV3Vo6llI", "userLabel": "Depot" }
{ "kind": "manual", "lat": 51.5072, "lng": -0.1276, "userLabel": "Back gate" }
```

`userLabel` es opcional. Las ubicaciones vuelven por la API porque son tus propios registros; nunca viajan en un [webhook](./webhooks.md).

## Lugares guardados {/* #saved-places */}

Los nombres y los pines que guardaste, primero los más recientes. `kind` siempre es `custom`, un lugar que guardaste tú. `source` es `manual` para un pin (envía `latitude` y `longitude`) o `google_place` (envía `place_id`).

- **Direcciones:** `GET /places` · `POST /places` · `GET`, `PATCH`, `DELETE /places/{id}`
- **Orden:** `-created_at` (predeterminado), `created_at`
- **Campos:** `id`, `kind`, `label`, `source`, `place_id`, `latitude`, `longitude`, `created_at`, `updated_at`
- **Tú envías:** `label` (hasta 120 caracteres) y `source`, los dos obligatorios; `place_id`, `latitude`, `longitude`

```bash
curl -X POST "$WAYLOCK_API/places" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"label": "Depot gate B", "source": "manual", "latitude": 53.4794, "longitude": -2.2453}'
```

## Planes de ruta {/* #route-plans */}

Rondas de entregas, viajes y rutas simples, primero los más recientes. `kind` es `simple`, `delivery` o `trip`, y un plan de ruta conserva su tipo. `status` avanza en un solo sentido: `draft` → `active` (empezado) → `completed` (terminado), y cualquiera de ellos → `archived`. Un plan de ruta nuevo empieza como `draft` o `active`. Los puntos de inicio y fin solo cambian mientras es un borrador. `settings` guarda los ajustes del plan de ruta tal como los guardó la app; lee uno que hayas hecho en la app antes de escribir el tuyo. `optimisation_version` cuenta cuántas veces se optimizó el orden.

- **Direcciones:** `GET /routes` · `POST /routes` · `GET`, `PATCH`, `DELETE /routes/{id}`
- **Filtro:** `status.eq`
- **Orden:** `-created_at` (predeterminado), `created_at`
- **Campos:** `id`, `kind`, `status`, `origin`, `destination`, `settings`, `optimisation_version`, `created_at`, `updated_at`
- **Tú envías:** `kind` y `origin`, los dos obligatorios; `status`, `destination` (no lo pongas si la ronda termina en su última parada), `settings`

```bash
curl "$WAYLOCK_API/routes?status.eq=active" -H "Authorization: Bearer $WAYLOCK_KEY"
```

```json
{
  "data": [
    {
      "id": "6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24",
      "kind": "delivery",
      "status": "active",
      "origin": { "kind": "manual", "lat": 53.4794, "lng": -2.2453, "userLabel": "Depot" },
      "destination": null,
      "optimisation_version": 2,
      "created_at": "2026-11-21T06:40:12.000Z",
      "updated_at": "2026-11-21T07:05:48.000Z"
    }
  ],
  "meta": { "next_cursor": null, "limit": 20 }
}
```

Arriba no aparece `settings`. Cada plan de ruta lo lleva, con el formato propio de la app.

Terminar una ronda:

```bash
curl -X PATCH "$WAYLOCK_API/routes/6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

## Paradas {/* #stops */}

Las paradas de tus planes de ruta. `seq` es el número de una parada en su plan de ruta, desde 0, y lo pone Waylock. Una parada nueva va al final de un plan de ruta en borrador o empezado, como `pending`; un plan de ruta tiene como máximo 100. `constraints` guarda las posiciones fijas y las franjas horarias tal como las guardó la app. El resultado se registra una sola vez, de `pending` a `delivered`, `failed` o `skipped`, y `completed_at` guarda cuándo. Una parada con resultado es definitiva: no puede cambiar, moverse ni eliminarse. Una parada se queda en su plan de ruta; para pasarla a otro, elimínala y agrégala allí. Al eliminar una parada pendiente se cierra el hueco en la numeración.

- **Direcciones:** `GET /stops` · `POST /stops` · `GET`, `PATCH`, `DELETE /stops/{id}`
- **Filtro:** `plan_id.eq`
- **Orden:** `seq`, `-seq`, `created_at`, `-created_at`
- **Campos:** `id`, `plan_id`, `seq`, `place_snapshot`, `constraints`, `status`, `completed_at`, `created_at`, `updated_at`
- **Tú envías:** `plan_id` y `place_snapshot`, los dos obligatorios; `constraints`; `status` para registrar el resultado

Agregar una entrega al final de una ronda:

```bash
curl -X POST "$WAYLOCK_API/stops" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24", "place_snapshot": {"kind": "manual", "lat": 53.4668, "lng": -2.3197, "userLabel": "Unit 4, Trafford Park"}}'
```

Marcarla como entregada:

```bash
curl -X PATCH "$WAYLOCK_API/stops/c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "delivered"}'
```

## Pedidos de parada del viaje {/* #trip-stop-requests */}

Paradas que pediste a lo largo de un viaje, como gasolina a entre 50 y 60 km, primero las más antiguas. `anchor` dice desde dónde se mide el rango: `origin`, el inicio del viaje, o `previous_stop`. `chosen_place` es el lugar elegido para el pedido, cuando ya hay uno.

- **Direcciones:** `GET /trip_requests` · `POST /trip_requests` · `GET`, `PATCH`, `DELETE /trip_requests/{id}`
- **Filtro:** `plan_id.eq`
- **Orden:** `created_at` (predeterminado), `-created_at`
- **Campos:** `id`, `plan_id`, `seq`, `query`, `range_start_meters`, `range_end_meters`, `anchor`, `chosen_place`, `created_at`, `updated_at`
- **Tú envías:** `plan_id`, `seq` (de 0 a 99), `query` (hasta 120 caracteres), `range_start_meters`, `range_end_meters` y `anchor`, todos obligatorios; `chosen_place`

```bash
curl -X POST "$WAYLOCK_API/trip_requests" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "b85d2c6f-1e4a-4b37-9c08-7f3e2a1d6b59", "seq": 0, "query": "fuel", "range_start_meters": 50000, "range_end_meters": 60000, "anchor": "origin"}'
```

## Familia, solo lectura {/* #family-read-only */}

Un grupo familiar incluye a otras personas, así que desde fuera de Waylock es de solo lectura, diga lo que diga la clave: un `POST`, `PATCH` o `DELETE` responde `405`. Los dos necesitan la casilla **Familia** (`family:read`).

| Dirección | Qué contiene |
|---|---|
| `GET /households`, `GET /households/{id}` | El `name` de tu grupo familiar, su `seat_limit` y tu `role` en él: `owner` o `member`. Nunca quién más está |
| `GET /household_memberships`, `GET /household_memberships/{id}` | Tu propio lugar en un grupo familiar: `household_id`, `role`, `accepted_at` |

```bash
curl "$WAYLOCK_API/households" -H "Authorization: Bearer $WAYLOCK_KEY"
```

## Plan y uso, solo lectura {/* #plan-and-usage-read-only */}

Los dos necesitan la casilla **Plan y uso** (`usage:read`), y los dos responden `405` a todo lo que no sea `GET`.

| Dirección | Qué contiene |
|---|---|
| `GET /plan`, `GET /plan/{id}` | Tu plan: `plan_code` (`free`, `pro`, `family` u otro código), `plan_name`, `source` (`play`, `polar`, `admin` o `referral`), tu `ai_level` (`spark`, `pulse` o `surge`), `starts_at`, `ends_at` |
| `GET /usage`, `GET /usage/{id}` | Lo que llevas usado: el día o el mes UTC en `period`, qué se contó en `kind` (como `route_requests` o `ai_calls`) y el `count` hasta ahora |
| `GET /token` | Qué es la clave de este pedido y qué permisos tiene. No necesita ninguna casilla ([ejemplo](./access-keys.md#checking-what-a-key-can-do)) |

```bash
curl "$WAYLOCK_API/usage" -H "Authorization: Bearer $WAYLOCK_KEY"
```

Los pagos, los tokens de compra y los detalles de la suscripción en Polar nunca están aquí.
