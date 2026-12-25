---
id: assistants
title: "把 Claude 或 ChatGPT 连接到 Waylock"
description: "把 Waylock 的 MCP 地址添加到助手，在 Waylock 页面上批准它能做什么，确认它请求的删除，并在“其他应用”中断开连接。"
sidebar_label: 助手
sidebar_position: 4
slug: /developers/assistants
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# 助手

<GuideByline path="/guide/developers/assistants/" />

**Claude、ChatGPT 和编程工具可以通过 Waylock 的 MCP 地址，用你的路线来做规划**。每个助手都由你在 Waylock 页面上批准，它能做什么也由你选。它从不需要访问密钥。

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp
```

同一个地址，也在[其他应用](https://waylock.aoneahsan.com/account/apps)的**助手**部分，并带有复制按钮。

## 连接助手 {/* #connecting-one */}

| 助手 | 步骤 |
|---|---|
| Claude | 打开 Settings → Connectors → **Add custom connector**。粘贴地址，并命名为 Waylock。Claude 会打开一个 Waylock 页面：选好它能做什么，再按**允许**。 |
| ChatGPT | 打开 Settings → Connectors → **Create**（如有提示，请开启开发者模式）。粘贴地址，选择 OAuth，然后保存。ChatGPT 会打开一个 Waylock 页面：选好它能做什么，再按**允许**。 |
| Claude Code | 在终端中运行下面的命令，再在 Claude Code 中输入 `/mcp`，选择 `waylock`。浏览器会打开一个 Waylock 页面：选好它能做什么，再按**允许**。 |
| Cursor | 打开 Settings → MCP → **Add new MCP server**。选择 Streamable HTTP，并粘贴地址。Cursor 会打开一个 Waylock 页面：选好它能做什么，再按**允许**。 |

```bash
claude mcp add --transport http waylock https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp
```

## 征求你同意的页面 {/* #the-page-that-asks-you */}

Waylock 页面会写明助手的名称和它返回的地址，以及它将以哪个账户的身份操作。你为已保存的地点、路线安排、站点和行程停靠需求勾选**读取**、**更改**或**删除**，为家庭组以及套餐和用量勾选**读取**。至少勾选一个“读取”，或选择**不允许**。

- 除非你勾选，否则“删除”是关闭的。即使勾选了，每次删除也要等你在 Waylock 中同意。
- 开启[两步登录](./two-step-sign-in.md)后，在已记住的浏览器上，允许只读访问不需要验证码。只要勾选“更改”或“删除”，就会要求输入验证码。
- 如果套餐允许的助手都已连接，页面会说明。请先在“其他应用”中移除一个。

助手永远读不到你的 Google 登录信息、两步登录验证码、密钥、付款、你自己的 AI 密钥，或其他人的路线安排。

## 助手能做什么 {/* #what-an-assistant-can-do */}

它的工具与你的勾选项对应，每个部分一组：

| 工具 | 作用 |
|---|---|
| `list_places`, `list_routes`, `list_stops`, `list_trip_requests` | 每次最多 50 条记录，并附上获取下一页的游标。站点和行程停靠需求可按 `plan_id.eq` 筛选，路线安排可按 `status.eq` 筛选 |
| `get_…` | 按 ID 获取一条记录 |
| `create_…`, `update_…` | 创建或更改记录，遵守与 [API](./api.md#route-plans) 相同的行程规则 |
| `prepare_delete_…` | 请求你同意删除一条记录。你确认之前，什么都不会删除 |
| `list_households`, `list_household_memberships`, `list_plan`, `list_usage` 及其 `get_…` | 只读。没有可以更改它们的工具 |

所以，“把这六个送货点加到星期二那趟的最后”“把站点 4 标为未能送达”或“我今天用了多少次路线请求？”都可以，只要在你勾选的范围之内。每次调用都会与你的密钥一起，计入套餐的每日请求数。

## 删除要等你同意 {/* #deletes-wait-for-your-yes */}

助手要删除地点、路线安排、站点或行程停靠需求时，只会先准备好删除。它会得到一个形如 `https://waylock.aoneahsan.com/developers/confirm/<id>` 的链接，再转给你。

1. 登录 Waylock 后打开链接。
2. 查看**它请求删除的内容**。
3. 选择**删除**，或**保留**。

请求在发出 10 分钟后结束。如果你什么都不做，就什么都不会删除；仍想删除的话，请让助手再请求一次。还在等待的请求，列在“其他应用”的**等你同意**中，在那 10 分钟内可以稍后再打开。

## 重命名或断开连接 {/* #renaming-or-disconnecting */}

你允许过的每个助手，都在“其他应用”的**已连接**中，并显示连接时间和上次使用时间。

- **重命名**可以给它起一个 1 到 60 个字符的名称，显示在这份列表中。
- 选择**移除**，再按一次，就会断开连接。它再也不能访问你的账户，对话进行到一半也不行。

在网站上移除，Android 应用中也会移除，反过来也一样。
