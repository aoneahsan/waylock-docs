---
id: changelog
title: "Журнал изменений Waylock для разработчиков"
description: "Изменения API Waylock, адреса MCP для ассистентов, подписанных вебхуков и двухэтапного входа по датам, сначала новые, чтобы было видно, что и когда поменялось."
sidebar_label: Журнал изменений
sidebar_position: 7
slug: /developers/changelog
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Журнал изменений для разработчиков

<GuideByline path="/guide/developers/changelog/" />

Что менялось в доступе внешних приложений к Waylock, сначала новое. То, как API работает сейчас, всегда описывает [документ OpenAPI](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json).

## 21 ноября 2026 г. {/* #21-november-2026 */}

Заработала первая версия, `v1`.

- **API** по адресу `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1`: сохранённые места, планы маршрутов, остановки и запросы остановок в поездке можно читать, изменять и удалять; «Семью» и «Тариф и расход» можно читать. [API](./api.md)
- **Ключи доступа** (`wl_pat_…`) с отметками «Читать», «Изменять» и «Удалять» для каждой части. У ключа, который может что-то менять, всегда есть срок. [Ключи доступа](./access-keys.md)
- **MCP** по адресу `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp` для Claude, ChatGPT, Claude Code и Cursor. Удаление, о котором просит ассистент, ждёт вашего согласия 10 минут. [Ассистенты](./assistants.md)
- **Вебхуки** для 14 событий и `webhook.test`, подписанные по правилам Standard Webhooks. [Вебхуки](./webhooks.md)
- **Двухэтапный вход** на сайте и в приложении для Android, с десятью кодами восстановления и браузером или телефоном, который по вашему желанию запоминается на семь дней. [Двухэтапный вход](./two-step-sign-in.md)
- Подписки на календарь нет: в планах маршрутов нет дат.
