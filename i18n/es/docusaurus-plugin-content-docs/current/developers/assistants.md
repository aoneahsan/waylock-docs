---
id: assistants
title: "Conecta Claude o ChatGPT a Waylock"
description: Agrega la dirección MCP de Waylock a un asistente, aprueba lo que puede hacer, confirma lo que pide eliminar y desconéctalo desde Otras apps.
sidebar_label: Asistentes
sidebar_position: 4
slug: /developers/assistants
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Asistentes

<GuideByline path="/guide/developers/assistants/" />

**Claude, ChatGPT y las herramientas de programación pueden planificar con tus rutas a través de la dirección MCP de Waylock.** Tú apruebas cada uno en una página de Waylock y eliges qué puede hacer. Nunca necesita una clave de acceso.

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp
```

La misma dirección, con un botón para copiarla, está en **Asistentes**, dentro de [Otras apps](https://waylock.aoneahsan.com/account/apps).

## Conectar uno {/* #connecting-one */}

| Asistente | Pasos |
|---|---|
| Claude | Settings → Connectors → **Add custom connector**. Pega la dirección y ponle de nombre Waylock. Claude abre una página de Waylock: elige qué puede hacer y presiona **Permitir**. |
| ChatGPT | Settings → Connectors → **Create** (activa el modo de desarrollador si te lo pide). Pega la dirección, elige OAuth y guarda. ChatGPT abre una página de Waylock: elige qué puede hacer y presiona **Permitir**. |
| Claude Code | Ejecuta el comando de abajo en una terminal, luego escribe `/mcp` en Claude Code y elige `waylock`. Tu navegador abre una página de Waylock: elige qué puede hacer y presiona **Permitir**. |
| Cursor | Settings → MCP → **Add new MCP server**. Elige Streamable HTTP y pega la dirección. Cursor abre una página de Waylock: elige qué puede hacer y presiona **Permitir**. |

```bash
claude mcp add --transport http waylock https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp
```

## La página que te pregunta {/* #the-page-that-asks-you */}

La página de Waylock nombra al asistente y la dirección a la que vuelve, y dice en nombre de qué cuenta actuaría. Marcas **Leer**, **Cambiar** o **Eliminar** para Lugares guardados, Planes de ruta, Paradas y Pedidos de parada del viaje, y **Leer** para Familia y Plan y uso. Marca al menos una casilla de Leer, o elige **No permitir**.

- Eliminar está desactivado a menos que lo marques. Aun así, cada eliminación espera tu aprobación en Waylock.
- Con el [inicio de sesión en dos pasos](./two-step-sign-in.md) activado, un navegador recordado puede permitir el acceso de solo lectura sin código. Si marcas alguna casilla de Cambiar o Eliminar, se pide uno.
- Si ya conectaste todos los asistentes que permite tu plan, la página lo dice. Primero quita uno en Otras apps.

Un asistente nunca puede leer tu inicio de sesión con Google, los códigos de dos pasos, tus claves, tus pagos, tu clave de IA propia ni los planes de ruta de otra persona.

## Qué puede hacer un asistente {/* #what-an-assistant-can-do */}

Sus herramientas siguen tus casillas, un grupo por cada parte:

| Herramienta | Qué hace |
|---|---|
| `list_places`, `list_routes`, `list_stops`, `list_trip_requests` | Hasta 50 registros por llamada, con un cursor para la página siguiente. Las paradas y los pedidos del viaje se filtran por `plan_id.eq`; los planes de ruta, por `status.eq` |
| `get_…` | Un registro por su ID |
| `create_…`, `update_…` | Crea o cambia un registro, con las mismas reglas de viaje que [la API](./api.md#route-plans) |
| `prepare_delete_…` | Te pide eliminar un registro. No se elimina nada hasta que lo confirmes |
| `list_households`, `list_household_memberships`, `list_plan`, `list_usage` y sus `get_…` | Solo lectura. No hay herramientas que los cambien |

Así, “agrega estas seis entregas al final de la ronda del martes”, “marca la parada 4 como fallida” o “¿cuántos pedidos de ruta hice hoy?” funcionan, dentro de lo que marcaste. Cada llamada cuenta para los pedidos por día de tu plan, junto con tus claves.

## Lo que se elimina espera tu aprobación {/* #deletes-wait-for-your-yes */}

Cuando un asistente elimina un lugar, un plan de ruta, una parada o un pedido de parada del viaje, solo prepara la eliminación. Recibe un enlace con la forma `https://waylock.aoneahsan.com/developers/confirm/<id>` y te lo pasa.

1. Abre el enlace con tu sesión de Waylock iniciada.
2. Revisa **Lo que pidió eliminar**.
3. Elige **Eliminar** o **Conservar**.

El pedido termina 10 minutos después de hacerse. Si no haces nada, no se elimina nada; vuelve a pedirlo desde el asistente si todavía quieres eliminarlo. Los pedidos que siguen en espera aparecen en **Esperan tu aprobación**, en Otras apps, así que puedes abrir uno más tarde dentro de esos 10 minutos.

## Cambiar el nombre o desconectar {/* #renaming-or-disconnecting */}

Cada asistente que permitiste está en **Conectados**, en Otras apps, con la fecha en que se conectó y su último uso.

- **Cambiar nombre** le da un nombre de 1 a 60 caracteres en esa lista.
- **Quitar**, y presionar otra vez, lo desconecta. Ya no puede entrar a tu cuenta, ni siquiera a mitad de una conversación.

Si lo quitas en el sitio web, también se quita en la app para Android, y al revés.
