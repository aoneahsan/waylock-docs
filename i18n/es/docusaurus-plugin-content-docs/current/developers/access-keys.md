---
id: access-keys
title: Claves de acceso de Waylock
description: Crea una clave de acceso para la API de Waylock, elige qué puede leer, cambiar o eliminar y cuánto dura; después muéstrala, reemplázala o quítala.
sidebar_label: Claves de acceso
sidebar_position: 2
slug: /developers/access-keys
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Claves de acceso

<GuideByline path="/guide/developers/access-keys/" />

**Con una clave de acceso, una hoja de cálculo, un script o una herramienta de despacho usa la [API de Waylock](./api.md) en tu nombre, solo con lo que marcas.** Las claves se ven así: `wl_pat_…`. Se crean en **Otras apps**, en **Claves de acceso**: en el [sitio web](https://waylock.aoneahsan.com/account/apps) o en los **Ajustes** de la app para Android.

Dale a cada herramienta su propia clave: así, al quitar una, solo se detiene esa herramienta.

## Crear una clave {/* #making-a-key */}

1. Elige **Crear una clave**.
2. En **Para qué es**, ponle un nombre que solo ves tú, por ejemplo “Hoja del depósito”.
3. En **Qué puede hacer**, marca **Leer**, **Cambiar** o **Eliminar** en cada parte: Lugares guardados, Planes de ruta, Paradas y Pedidos de parada del viaje. Familia y Plan y uso solo tienen **Leer**. Marca al menos una casilla de Leer.
4. En **Cuánto dura**, elige 30 días, 90 días, un año o **Sin vencimiento**.
5. Crea la clave y cópiala. Te enviamos un correo para avisarte que se creó una clave, nunca con la clave.

Eliminar queda desactivado a menos que lo marques, y Cambiar y Eliminar solo alcanzan tus propios registros.

**Solo una clave de solo lectura puede quedar sin fecha de vencimiento.** Una clave con alguna casilla de Cambiar o Eliminar tiene que vencer a los 30 días, a los 90 días o al año; el servidor rechaza una sin vencimiento.

## Qué alcanza cada casilla {/* #what-each-tick-reaches */}

| Casilla | En la API | Direcciones |
|---|---|---|
| Lugares guardados | `places:read`, `places:write`, `places:delete` | `/places` |
| Planes de ruta | `routes:read`, `routes:write`, `routes:delete` | `/routes` |
| Paradas | `stops:read`, `stops:write`, `stops:delete` | `/stops` |
| Pedidos de parada del viaje | `trip_requests:read`, `trip_requests:write`, `trip_requests:delete` | `/trip_requests` |
| Familia | `family:read` | `/households`, `/household_memberships` |
| Plan y uso | `usage:read` | `/plan`, `/usage` |

**Cambiar** es el permiso `:write`: crea y cambia. Un pedido fuera de las casillas de la clave responde `403`, con el permiso que hacía falta en `details.scope`.

## Mostrar una clave otra vez {/* #showing-a-key-again */}

Waylock muestra una clave nueva una sola vez. Después, **Mostrar otra vez** funciona dentro de los diez minutos de haber iniciado sesión. Si iniciaste sesión hace más tiempo, la fila te pide **Iniciar sesión otra vez** y luego te devuelve a la misma fila. Con el [inicio de sesión en dos pasos](./two-step-sign-in.md) activado, para mostrar una clave también hace falta un código nuevo, incluso en un navegador o teléfono recordado.

Administración nunca muestra tu clave. Soporte ve su nombre, sus primeros caracteres, sus casillas y sus fechas, y de una dirección de webhook solo ve el host.

## Reemplazar una clave {/* #replacing-a-key */}

Elige **Reemplazar** y luego **Crear la clave nueva**. Waylock crea una clave nueva con el mismo nombre y los mismos permisos, y la anterior sigue funcionando 24 horas y luego se detiene; su fila dice cuándo. Si la clave anterior tenía fecha de vencimiento, la nueva vence 90 días después del reemplazo. Una clave sin vencimiento se reemplaza por otra sin vencimiento.

## Quitar una clave {/* #removing-a-key */}

Elige **Quitar** y presiona otra vez. La clave se detiene de inmediato, y el próximo pedido que la use responde `401`.

## Comprobar qué puede hacer una clave {/* #checking-what-a-key-can-do */}

`GET /token` no necesita ninguna casilla. Responde con el tipo de credencial, el ID de tu cuenta y los permisos que tiene:

```bash
curl https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/token \
  -H "Authorization: Bearer $WAYLOCK_KEY"
```

```json
{
  "data": {
    "kind": "pat",
    "user_id": "4c1e8a2f-6b3d-4f90-a7e5-2d9c0b1a8e63",
    "client_id": null,
    "scopes": ["account:read", "routes:read", "stops:read", "stops:write"]
  }
}
```

Cada fila de Otras apps también muestra cuándo se creó la clave, cuándo se usó por última vez y cuándo vence.

## Cuántas puedes tener {/* #how-many-you-can-have */}

Gratis permite 5 claves a la vez, Pro 25 y Familia 50. Cuando todas están en uso, quita una clave o [mira los planes](https://waylock.aoneahsan.com/plans). Todos los límites están en el [resumen](./index.md#limits-on-each-plan).

No pongas una clave en código compartido ni en repositorios públicos. Quien la tenga puede hacer lo que permiten sus casillas hasta que la quites.
