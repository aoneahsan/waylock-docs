---
id: index
title: "面向开发者的 Waylock"
description: "脚本、Claude 或 ChatGPT 等助手，或你自己的服务器，可以访问你 Waylock 账户中的哪些内容；有哪三种接入方式，各自允许做什么。"
sidebar_label: 概览
sidebar_position: 1
slug: /developers
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# 面向开发者的 Waylock

<GuideByline path="/guide/developers/" />

**你已保存的地点、路线安排、站点和行程停靠需求，可以由你自己连接的工具，从 Waylock 外部读取和更改**。比如，带访问密钥的仓库表格、用你的路线做规划的 Claude 这类助手，或者一有站点标为已送达就收到通知的调度系统。每一个都在**其他应用**中设置：网站上在[账户 → 其他应用](https://waylock.aoneahsan.com/account/apps)，Android 应用中在**设置 → 其他应用**。两处显示的是同一份列表，在一处移除，两处都会移除。

每个密钥、助手或 Webhook 都以你的身份操作，只能访问你自己的记录，而且仅限你为它勾选的部分。

## 三种接入方式 {/* #three-ways-in */}

| 方式 | 用途 | 阅读 |
|---|---|---|
| 访问密钥和 API | 用表格、脚本或调度工具列出路线安排、为草稿添加站点，或读取今天的用量 | [访问密钥](./access-keys.md)、[API](./api.md) |
| 助手 | 对 Claude、ChatGPT、Claude Code 或 Cursor 说“把这六个送货点加到星期二那趟”，或问“今天哪些站点未能送达？” | [助手](./assistants.md) |
| Webhook | 有事发生时，例如路线开始或站点跳过，Waylock 会向你的服务器发送带签名的消息 | [Webhook](./webhooks.md) |

没有日历订阅。Waylock 的路线安排不带日期，没有内容可放进日历。

## 外部应用能访问什么 {/* #what-an-outside-app-can-reach */}

| 部分 | 包含的内容 | 从外部可以 |
|---|---|---|
| 已保存的地点 | 你保存的地点名称和图钉 | 读取、更改、删除 |
| 路线安排 | 配送、行程和简单路线，以及它们的设置 | 读取、更改、删除 |
| 站点 | 路线安排中的站点、固定位置、时间段和结果 | 读取、更改、删除 |
| 行程停靠需求 | 你在行程沿途提出的停靠需求，例如 50–60 km 处加油 | 读取、更改、删除 |
| 家庭组 | 你的家庭组、席位，以及你自己在其中的身份 | 只读 |
| 套餐和用量 | 你的套餐、AI 等级和今天的用量 | 只读 |

“删除”是单独的勾选项，除非你选择，否则是关闭的。助手要删除内容时，只会先准备好；你要在 10 分钟内到 Waylock 中确认，否则什么都不会删除。

不管密钥怎么设置，家庭组以及套餐和用量都是只读的：在那里使用 `POST`、`PATCH` 或 `DELETE` 会返回 `405`。外部应用不能邀请人、移除成员、更改席位，也不能触及付款。读取家庭组时，绝不会列出其他成员的名字。

## 外部应用永远不能访问什么 {/* #what-an-outside-app-can-never-reach */}

- 你的 Google 登录信息、两步登录验证码和恢复代码。
- 你的密钥、Webhook 签名密钥，以及你自己的 AI 密钥。
- 付款、银行卡，以及任何与购买有关的信息。
- 其他人的路线安排，家庭组里的人也不例外。
- GPS 轨迹。Waylock 不保存轨迹：你去过哪里，只体现在你自己的路线安排和站点结果中。
- 站点的包裹详情。Waylock 的服务器不保存这些。
- 管理后台，或其他人的账户。

不管密钥勾选了什么，API 中没有任何地址能访问这些内容。

## 地址 {/* #the-addresses */}

| 用途 | 地址 |
|---|---|
| API 基础地址 | `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1` |
| OpenAPI 文档 | [`…/api/v1/openapi.json`](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json)，也有 [Markdown](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.md) 版本。不需要密钥 |
| 供助手使用的 MCP | `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp` |
| 确认助手请求的删除 | `https://waylock.aoneahsan.com/developers/confirm/<id>` |

这些地址位于 Waylock 自己的 Supabase 项目上，所以不带 `waylock.aoneahsan.com` 这个名称。

## 各套餐的上限 {/* #limits-on-each-plan */}

| 限额 | 免费版 | Pro | 家庭版 |
|---|---|---|---|
| 同时拥有的访问密钥 | 5 | 25 | 50 |
| 每天的 API 和助手请求 | 5,000 | 50,000 | 100,000 |
| 同时拥有的 Webhook 地址 | 3 | 20 | 40 |
| 同时连接的助手 | 3 | 10 | 25 |

每日请求数把你所有的密钥和助手算在一起，每天在 UTC 午夜重新开始。每个密钥或助手还限制为每分钟 120 次请求，这样失控的脚本能及早停下。“其他应用”的**套餐用量**会显示你用了多少。需要更高的上限，请看[套餐](https://waylock.aoneahsan.com/plans)。

## 两步登录 {/* #two-step-sign-in */}

密钥、签名密钥和已连接的助手都值得保护。[两步登录](./two-step-sign-in.md)会在 Google 登录之后，再要求输入手机上的 6 位验证码；再次显示已保存的密钥时，也总是要求新的验证码。

## 目前的进展 {/* #where-things-stand */}

API、MCP 地址、Webhook 和两步登录自 2026 年 11 月 21 日起上线。Android 版 Waylock 也已向所有人开放（见[发布状态](../release-status.md)），所以你可以在网站上或应用内使用“其他应用”。这一部分的更改列在[更新日志](./changelog.md)中。
