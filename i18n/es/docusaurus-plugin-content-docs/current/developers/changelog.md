---
id: changelog
title: Registro de cambios para desarrolladores
description: "Cambios con fecha en la API de Waylock, la dirección MCP para asistentes, los webhooks firmados y el inicio de sesión en dos pasos, primero los más recientes."
sidebar_label: Registro de cambios
sidebar_position: 7
slug: /developers/changelog
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Registro de cambios para desarrolladores

<GuideByline path="/guide/developers/changelog/" />

Cambios en lo que las apps externas pueden alcanzar en Waylock, primero los más recientes. El [documento OpenAPI](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json) siempre describe la API tal como funciona ahora.

## 21 de noviembre de 2026 {/* #21-november-2026 */}

Se activó la primera versión, `v1`.

- **API** en `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1`: lugares guardados, planes de ruta, paradas y pedidos de parada del viaje para leer, cambiar y eliminar; Familia y Plan y uso para leer. [La API](./api.md)
- **Claves de acceso** (`wl_pat_…`) con casillas de Leer, Cambiar y Eliminar en cada parte. Una clave que puede cambiar cosas siempre tiene fecha de vencimiento. [Claves de acceso](./access-keys.md)
- **MCP** en `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp` para Claude, ChatGPT, Claude Code y Cursor. Lo que un asistente pide eliminar espera tu aprobación durante 10 minutos. [Asistentes](./assistants.md)
- **Webhooks** para 14 eventos más `webhook.test`, firmados según Standard Webhooks. [Webhooks](./webhooks.md)
- **Inicio de sesión en dos pasos** en el sitio web y en la app para Android, con diez códigos de recuperación y la opción de recordar un navegador o un teléfono durante siete días. [Inicio de sesión en dos pasos](./two-step-sign-in.md)
- No hay calendario por suscripción: los planes de ruta no llevan fecha.
