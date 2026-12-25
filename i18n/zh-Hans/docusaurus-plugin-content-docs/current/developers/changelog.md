---
id: changelog
title: "Waylock 开发者更新日志"
description: "Waylock 的 API、供助手使用的 MCP 地址、带签名的 Webhook 和两步登录的更改，都带日期，最新的在前，方便你查看什么时候改了什么。"
sidebar_label: 更新日志
sidebar_position: 7
slug: /developers/changelog
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# 开发者更新日志

<GuideByline path="/guide/developers/changelog/" />

这里记录外部应用在 Waylock 中能访问的内容有哪些更改，最新的在前。[OpenAPI 文档](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json)描述的始终是 API 当前的运行方式。

## 2026 年 11 月 21 日 {/* #21-november-2026 */}

第一个版本 `v1` 上线。

- **API** 位于 `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1`：可以读取、更改和删除已保存的地点、路线安排、站点和行程停靠需求；可以读取家庭组以及套餐和用量。[API](./api.md)
- **访问密钥**（`wl_pat_…`），每个部分都可以勾选“读取”“更改”和“删除”。能更改内容的密钥，一定有到期日。[访问密钥](./access-keys.md)
- **MCP** 位于 `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp`，供 Claude、ChatGPT、Claude Code 和 Cursor 使用。助手请求的删除会等你同意，等待 10 分钟。[助手](./assistants.md)
- **Webhook** 支持 14 种事件，另有 `webhook.test`，按 Standard Webhooks 的方式签名。[Webhook](./webhooks.md)
- **两步登录**可用于网站和 Android 应用，有十个恢复代码，还可以选择在浏览器或手机上记住七天。[两步登录](./two-step-sign-in.md)
- 没有日历订阅：路线安排不带日期。
