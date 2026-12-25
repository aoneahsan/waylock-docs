---
id: access-keys
title: "Waylock 访问密钥"
description: "为 API 创建 Waylock 访问密钥，选择它能读取、更改或删除什么，以及有效多久；之后可以再次显示、更换或移除它。"
sidebar_label: 访问密钥
sidebar_position: 2
slug: /developers/access-keys
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# 访问密钥

<GuideByline path="/guide/developers/access-keys/" />

**有了访问密钥，表格、脚本或调度工具就能以你的身份使用 [Waylock API](./api.md)，而且只能做你勾选的事**。密钥的样子是 `wl_pat_…`。你在**其他应用**的**访问密钥**部分创建它：可以在[网站](https://waylock.aoneahsan.com/account/apps)上，也可以在 Android 应用的**设置**中。

给每个工具单独一个密钥，移除时就只停用那一个。

## 创建密钥 {/* #making-a-key */}

1. 选择**创建密钥**。
2. 在**用途**中起一个只有你能看到的名字，例如“仓库表格”。
3. 在**它能做什么**中，为每个部分勾选**读取**、**更改**或**删除**：已保存的地点、路线安排、站点和行程停靠需求。家庭组以及套餐和用量只有**读取**。至少要勾选一个“读取”。
4. 在**有效期**中，选择 30 天、90 天、一年，或**永不到期**。
5. 创建密钥并复制。我们会发邮件告诉你创建了一个密钥，但邮件里绝不会有密钥本身。

除非你勾选，否则“删除”是关闭的；“更改”和“删除”只涉及你自己的记录。

**只有只读密钥可以不设到期日**。只要勾选了“更改”或“删除”，密钥就必须在 30 天、90 天或一年后到期；如果设为永不到期，服务器会拒绝。

## 每个勾选项对应什么 {/* #what-each-tick-reaches */}

| 勾选项 | 在 API 中 | 地址 |
|---|---|---|
| 已保存的地点 | `places:read`, `places:write`, `places:delete` | `/places` |
| 路线安排 | `routes:read`, `routes:write`, `routes:delete` | `/routes` |
| 站点 | `stops:read`, `stops:write`, `stops:delete` | `/stops` |
| 行程停靠需求 | `trip_requests:read`, `trip_requests:write`, `trip_requests:delete` | `/trip_requests` |
| 家庭组 | `family:read` | `/households`, `/household_memberships` |
| 套餐和用量 | `usage:read` | `/plan`, `/usage` |

**更改**就是 `:write` 权限：可以创建，也可以更改。超出密钥勾选范围的请求会返回 `403`，所需的权限写在 `details.scope` 中。

## 再次显示密钥 {/* #showing-a-key-again */}

新密钥只显示一次。之后，在登录后的十分钟内可以使用**再次显示**。如果登录时间更早，那一行会请你**重新登录**，然后带你回到同一行。开启[两步登录](./two-step-sign-in.md)后，显示密钥还需要新的验证码，在已记住的浏览器或手机上也一样。

管理后台绝不显示你的密钥。支持人员能看到它的名称、开头几个字符、勾选项和日期；对于 Webhook 地址，只能看到主机名。

## 更换密钥 {/* #replacing-a-key */}

选择**更换**，再选**创建新密钥**。Waylock 会创建一个名称和权限范围都相同的新密钥；旧密钥还能用 24 小时，然后停用，那一行会写明停用时间。如果旧密钥设有到期日，新密钥会在更换后 90 天到期。永不到期的密钥，更换后仍是永不到期。

## 移除密钥 {/* #removing-a-key */}

选择**移除**，再按一次。密钥立即停用，下一个使用它的请求会返回 `401`。

## 查看密钥能做什么 {/* #checking-what-a-key-can-do */}

`GET /token` 不需要任何勾选项。它会返回凭据的类型、你的账户 ID 和它拥有的权限：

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

“其他应用”中的每一行，也会显示密钥的创建时间、上次使用时间和到期时间。

## 可以有多少个密钥 {/* #how-many-you-can-have */}

免费版最多同时有 5 个密钥，Pro 为 25 个，家庭版为 50 个。全部用上之后，请移除一个，或[查看套餐](https://waylock.aoneahsan.com/plans)。所有上限都在[概览](./index.md#limits-on-each-plan)中。

不要把密钥放进共享代码或公开仓库。在你移除它之前，任何拿到密钥的人都能做它勾选的事。
