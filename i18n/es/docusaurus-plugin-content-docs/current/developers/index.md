---
id: index
title: Waylock para desarrolladores
description: "Qué puede alcanzar en tu cuenta de Waylock un script, un asistente como Claude o ChatGPT o tu propio servidor, las tres formas de entrar y qué permite cada una."
sidebar_label: Resumen
sidebar_position: 1
slug: /developers
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Waylock para desarrolladores

<GuideByline path="/guide/developers/" />

**Tus lugares guardados, planes de ruta, paradas y pedidos de parada del viaje se pueden leer y cambiar desde fuera de Waylock, con herramientas que conectas tú.** Una hoja de cálculo del depósito con una clave de acceso, un asistente como Claude que planifica con tus rutas, o tu sistema de despacho que se entera en el momento en que una parada se marca como entregada. Cada una se configura en **Otras apps**: en el sitio web, en [Cuenta → Otras apps](https://waylock.aoneahsan.com/account/apps), o en la app para Android, en **Ajustes → Otras apps**. Los dos muestran la misma lista, así que lo que quitas en un lado se quita en los dos.

Cada clave, asistente o webhook actúa en tu nombre y alcanza solo tus propios registros, y solo las partes que marcas para él.

## Tres formas de entrar {/* #three-ways-in */}

| Forma | Para qué sirve | Leer |
|---|---|---|
| Una clave de acceso y la API | Una hoja de cálculo, un script o una herramienta de despacho lista tus planes de ruta, agrega paradas a una ronda en borrador o lee lo usado hoy | [Claves de acceso](./access-keys.md), [La API](./api.md) |
| Un asistente | Pídele a Claude, ChatGPT, Claude Code o Cursor “agrega estas seis entregas a la ronda del martes” o “¿qué paradas fallaron hoy?” | [Asistentes](./assistants.md) |
| Webhooks | Waylock envía un mensaje firmado a tu servidor cuando pasa algo, como una ruta que empieza o una parada omitida | [Webhooks](./webhooks.md) |

No hay calendario por suscripción. Los planes de ruta de Waylock no llevan fecha, así que no hay nada que poner en un calendario.

## Qué puede alcanzar una app externa {/* #what-an-outside-app-can-reach */}

| Parte | Qué contiene | Desde afuera |
|---|---|---|
| Lugares guardados | Los nombres y los pines que guardaste | Leer, cambiar, eliminar |
| Planes de ruta | Rondas de entregas, viajes y rutas simples, con sus ajustes | Leer, cambiar, eliminar |
| Paradas | Las paradas de tus planes de ruta, posiciones fijas, franjas horarias y resultados | Leer, cambiar, eliminar |
| Pedidos de parada del viaje | Paradas que pediste a lo largo de un viaje, como gasolina a 50–60 km | Leer, cambiar, eliminar |
| Familia | Tu grupo familiar, sus lugares y tu propio lugar en él | Solo lectura |
| Plan y uso | Tu plan, tu nivel de IA y lo que llevas usado hoy | Solo lectura |

Eliminar tiene su propia casilla, desactivada a menos que la elijas. Cuando un asistente elimina algo, solo prepara la eliminación; tú la confirmas en Waylock dentro de 10 minutos, o no se elimina nada.

Familia y Plan y uso son de solo lectura, diga lo que diga la clave: ahí un `POST`, `PATCH` o `DELETE` responde `405`. Nada desde afuera puede invitar a alguien, quitar a un integrante, cambiar lugares ni tocar un pago. La lectura de un grupo familiar nunca nombra a sus otros integrantes.

## Qué no puede alcanzar nunca una app externa {/* #what-an-outside-app-can-never-reach */}

- Tu inicio de sesión con Google, los códigos de dos pasos y los códigos de recuperación.
- Tus claves, los secretos de los webhooks y tu clave de IA propia.
- Pagos, tarjetas ni nada sobre una compra.
- Los planes de ruta de otras personas, ni siquiera los de tu Familia.
- Un rastro de GPS. Waylock no guarda ninguno: por dónde pasaste solo existe en tus propios planes de ruta y en los resultados de tus paradas.
- Datos de los paquetes de una parada. El servidor de Waylock no guarda ninguno.
- Administración o la cuenta de otra persona.

Ninguna dirección de la API llega a esto, sean cuales sean las casillas marcadas en la clave.

## Las direcciones {/* #the-addresses */}

| Para qué sirve | Dirección |
|---|---|
| Base de la API | `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1` |
| Documento OpenAPI | [`…/api/v1/openapi.json`](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json), también en [Markdown](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.md). No hace falta una clave |
| MCP, para asistentes | `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp` |
| Confirmar lo que un asistente pide eliminar | `https://waylock.aoneahsan.com/developers/confirm/<id>` |

Las direcciones están en el propio proyecto de Supabase de Waylock; por eso no llevan el nombre `waylock.aoneahsan.com`.

## Límites de cada plan {/* #limits-on-each-plan */}

| Límite | Gratis | Pro | Familia |
|---|---|---|---|
| Claves de acceso a la vez | 5 | 25 | 50 |
| Pedidos de la API y de asistentes por día | 5,000 | 50,000 | 100,000 |
| Direcciones de webhook a la vez | 3 | 20 | 40 |
| Asistentes conectados a la vez | 3 | 10 | 25 |

Los pedidos por día suman todas tus claves y todos tus asistentes juntos, y el día vuelve a empezar a la medianoche UTC. Cada clave o asistente tiene además un tope de 120 pedidos por minuto, así que un script fuera de control se detiene pronto. Otras apps muestra cómo vas en **Lo que usas de tu plan**. Si necesitas más, mira los [planes](https://waylock.aoneahsan.com/plans).

## Inicio de sesión en dos pasos {/* #two-step-sign-in */}

Vale la pena proteger las claves, los secretos de firma y los asistentes conectados. El [inicio de sesión en dos pasos](./two-step-sign-in.md) agrega un código de seis dígitos de tu teléfono después de Google, y para mostrar otra vez una clave guardada siempre se pide un código nuevo.

## Cómo están las cosas {/* #where-things-stand */}

La API, la dirección MCP, los webhooks y el inicio de sesión en dos pasos están activos desde el 21 de noviembre de 2026. Waylock para Android también está abierto a todo el mundo (mira el [estado del lanzamiento](../release-status.md)), así que puedes usar Otras apps en el sitio web o en la app. Los cambios de esta sección aparecen en el [registro de cambios](./changelog.md).
