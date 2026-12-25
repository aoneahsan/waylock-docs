---
id: api
title: "Waylock API"
description: "Waylock REST API 说明：基础地址、Authorization 请求头、响应格式、错误、游标分页、频率限制，以及每种资源和对应的 curl 示例。"
sidebar_label: API
sidebar_position: 3
slug: /developers/api
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Waylock API

<GuideByline path="/guide/developers/api/" />

**Waylock API 是一套 JSON REST API，用于你自己的地点、路线安排、站点和行程停靠需求**。每个请求都带有[访问密钥](./access-keys.md)，并发往同一个基础地址：

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1
```

[OpenAPI 文档](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json)描述了每个地址和字段，由 API 所用的同一份字段列表生成。它不需要密钥，另有一份 [Markdown 版本](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.md)。下面的示例先设置两个 shell 变量：

```bash
export WAYLOCK_API="https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1"
export WAYLOCK_KEY="wl_pat_…"   # from Other apps → Access keys
```

## 为请求授权 {/* #signing-requests */}

把密钥作为 bearer 令牌发送：

```bash
curl "$WAYLOCK_API/routes" -H "Authorization: Bearer $WAYLOCK_KEY"
```

请求以你的身份进行。它能看到你在 Waylock 中看到的记录，仅限密钥勾选的部分，看不到其他人的任何内容。API 也接受你所连接助手的登录令牌，不过助手通常通过 [MCP](./assistants.md) 接入。

正文是 JSON，使用 `Content-Type: application/json`，最大 64 KB。资源没有列出的字段会被拒绝，绝不会忽略。

## 返回什么 {/* #what-comes-back */}

单条记录放在 `data` 中返回：

```json
{ "data": { "id": "9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70", "label": "Depot gate B", "source": "manual" } }
```

列表按页返回，并带有 `meta`：

```json
{ "data": [ { "id": "…" }, { "id": "…" } ], "meta": { "next_cursor": "eyJyIjoi…", "limit": 20 } }
```

创建成功时返回 `201` 和新记录。删除成功时返回 `204`，没有正文；如果是助手请求的删除，则返回 `202`（见[删除](#deleting)）。

## 错误 {/* #errors */}

所有错误的格式都相同。`message` 是可以直接给人看的一句话；写信给我们时，请附上 `correlation_id`。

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

| 状态 | `code` | 何时出现 |
|---|---|---|
| 400 | `invalid_request` | 字段缺失、不允许或格式不对（`details.issues` 会逐一列出），正文不是 JSON，关联的记录不属于你，或游标已过期 |
| 401 | `invalid_token` | 没有密钥，或密钥错误、已到期或已移除 |
| 403 | `scope_required` | 密钥没有勾选这一项。`details.scope` 会写明需要哪一项 |
| 404 | `not_found` | 你的账户中没有这个 ID，也包括其他人的 ID 和格式错误的 ID |
| 405 | `method_not_allowed` | 地址存在，但不支持这个方法，例如对 `/households` 使用 `POST` |
| 409 | `conflict` | 行程规则拒绝了更改，例如为已完成的路线安排添加站点。`message` 会说明是哪条规则 |
| 413 | `payload_too_large` | 正文超过 64 KB |
| 429 | `rate_limited` | 请求太多。请等待 `Retry-After` 给出的秒数 |
| 500 | `internal` | 我们这边出了问题 |

## 分页结果 {/* #pages-of-results */}

列表默认返回 20 条记录，也可以用 `limit` 指定 1 到 50 条。如果还有更多，`meta.next_cursor` 会给出游标；用同样的查询，把它作为 `cursor` 发回来。值为 `null` 时，表示已经全部取完。

```bash
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50&cursor=eyJyIjoi…" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
```

游标有效期为 15 分钟，只能用于生成它的那个查询。过期后，请去掉游标重新开始。下文中，每个列表都在 `sort` 下列出可用的排序，并以 `field.eq=value` 的形式列出筛选条件。

## 频率限制 {/* #rate-limits */}

- 每个密钥或助手**每分钟 120 次请求**。
- **每日请求数**按你个人计算，所有密钥和助手加在一起：免费版 5,000，Pro 50,000，家庭版 100,000。每天在 UTC 午夜重新开始。

响应会带有 `RateLimit-Limit`、`RateLimit-Remaining` 和 `RateLimit-Reset`（两项限制中较紧的那一项还有多少秒重新开始）。`429` 还会带上 `Retry-After`。被拒绝的请求也会计数，所以不停重试只会一直被拒绝。

## 删除 {/* #deleting */}

如果密钥勾选了**删除**，`DELETE` 会立即移除记录，并返回 `204`。

如果是助手请求删除，则不会马上删除任何内容。API 会返回 `202`：

```json
{
  "data": {
    "status": "pending_confirmation",
    "confirm_url": "https://waylock.aoneahsan.com/developers/confirm/2d7c9e14-5a3b-4f86-8e0d-b1c4a7f3e952",
    "expires_at": "2026-11-21T10:22:00.000Z"
  }
}
```

用户打开链接，看到它请求删除的内容，再选择**删除**或**保留**。10 分钟后请求结束，什么都不会删除。详见[助手](./assistants.md#deletes-wait-for-your-yes)。

## 位置 {/* #locations */}

`origin`、`destination`、站点的 `place_snapshot` 和行程停靠需求的 `chosen_place` 都是位置，采用应用自己的格式：Google 地点，或你放置的图钉。

```json
{ "kind": "google_place", "placeId": "ChIJdd4hrwug2EcRmSrV3Vo6llI", "userLabel": "Depot" }
{ "kind": "manual", "lat": 51.5072, "lng": -0.1276, "userLabel": "Back gate" }
```

`userLabel` 为选填。位置会通过 API 返回，因为它们是你自己的记录；但绝不会出现在 [Webhook](./webhooks.md) 中。

## 已保存的地点 {/* #saved-places */}

你保存的地点名称和图钉，最新的在前。`kind` 始终为 `custom`，即你自己保存的地点。`source` 为 `manual` 时表示图钉（请发送 `latitude` 和 `longitude`），为 `google_place` 时请发送 `place_id`。

- **地址**：`GET /places` · `POST /places` · `GET`、`PATCH`、`DELETE /places/{id}`
- **排序**：`-created_at`（默认）、`created_at`
- **字段**：`id`、`kind`、`label`、`source`、`place_id`、`latitude`、`longitude`、`created_at`、`updated_at`
- **你要发送**：`label`（最多 120 个字符）和 `source`，两者必填；`place_id`、`latitude`、`longitude`

```bash
curl -X POST "$WAYLOCK_API/places" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"label": "Depot gate B", "source": "manual", "latitude": 53.4794, "longitude": -2.2453}'
```

## 路线安排 {/* #route-plans */}

配送、行程和简单路线，最新的在前。`kind` 为 `simple`、`delivery` 或 `trip`，创建后不会改变。`status` 只朝一个方向变化：`draft` → `active`（已开始）→ `completed`（已完成），其中任何一个都可以 → `archived`。新的路线安排以 `draft` 或 `active` 开始。起点和终点只有在草稿状态下才能更改。`settings` 保存着应用存下的设置；写入之前，请先读取一份你在应用中创建的路线安排。`optimisation_version` 记录顺序优化过多少次。

- **地址**：`GET /routes` · `POST /routes` · `GET`、`PATCH`、`DELETE /routes/{id}`
- **筛选**：`status.eq`
- **排序**：`-created_at`（默认）、`created_at`
- **字段**：`id`、`kind`、`status`、`origin`、`destination`、`settings`、`optimisation_version`、`created_at`、`updated_at`
- **你要发送**：`kind` 和 `origin`，两者必填；`status`、`destination`（如果到最后一个站点就结束，请省略）、`settings`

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

上面省略了 `settings`。每份路线安排都带有它，采用应用自己的格式。

完成一趟配送：

```bash
curl -X PATCH "$WAYLOCK_API/routes/6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

## 站点 {/* #stops */}

路线安排中的站点。`seq` 是站点在路线安排中的编号，从 0 开始，由 Waylock 设定。新站点以 `pending` 状态，加到草稿或已开始的路线安排末尾；一份路线安排最多 100 个站点。`constraints` 保存着应用存下的固定位置和时间段。结果只能设置一次，从 `pending` 变为 `delivered`、`failed` 或 `skipped`，时间记录在 `completed_at` 中。有了结果的站点就不再变动：不能更改、移动或删除。站点始终属于它的路线安排；要移到另一份，请先删除，再添加到那一份。删除待记录的站点后，编号会自动补齐。

- **地址**：`GET /stops` · `POST /stops` · `GET`、`PATCH`、`DELETE /stops/{id}`
- **筛选**：`plan_id.eq`
- **排序**：`seq`、`-seq`、`created_at`、`-created_at`
- **字段**：`id`、`plan_id`、`seq`、`place_snapshot`、`constraints`、`status`、`completed_at`、`created_at`、`updated_at`
- **你要发送**：`plan_id` 和 `place_snapshot`，两者必填；`constraints`；用 `status` 设置结果

在一趟配送的末尾添加送货点：

```bash
curl -X POST "$WAYLOCK_API/stops" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24", "place_snapshot": {"kind": "manual", "lat": 53.4668, "lng": -2.3197, "userLabel": "Unit 4, Trafford Park"}}'
```

标为已送达：

```bash
curl -X PATCH "$WAYLOCK_API/stops/c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "delivered"}'
```

## 行程停靠需求 {/* #trip-stop-requests */}

你在行程沿途提出的停靠需求，例如 50 到 60 km 之间加油，最早的在前。`anchor` 说明范围从哪里量起：`origin` 表示行程起点，另一个是 `previous_stop`，即上一个站点。`chosen_place` 是为这个需求选定的地点，选定后才有。

- **地址**：`GET /trip_requests` · `POST /trip_requests` · `GET`、`PATCH`、`DELETE /trip_requests/{id}`
- **筛选**：`plan_id.eq`
- **排序**：`created_at`（默认）、`-created_at`
- **字段**：`id`、`plan_id`、`seq`、`query`、`range_start_meters`、`range_end_meters`、`anchor`、`chosen_place`、`created_at`、`updated_at`
- **你要发送**：`plan_id`、`seq`（0 到 99）、`query`（最多 120 个字符）、`range_start_meters`、`range_end_meters` 和 `anchor`，全部必填；`chosen_place`

```bash
curl -X POST "$WAYLOCK_API/trip_requests" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "b85d2c6f-1e4a-4b37-9c08-7f3e2a1d6b59", "seq": 0, "query": "fuel", "range_start_meters": 50000, "range_end_meters": 60000, "anchor": "origin"}'
```

## 家庭组，只读 {/* #family-read-only */}

家庭组涉及其他人，所以不管密钥怎么设置，从 Waylock 外部都只能读取：`POST`、`PATCH` 或 `DELETE` 会返回 `405`。两者都需要勾选**家庭组**（`family:read`）。

| 地址 | 包含的内容 |
|---|---|
| `GET /households`, `GET /households/{id}` | 你家庭组的 `name`、`seat_limit`，以及你在其中的 `role`：`owner` 或 `member`。绝不包含组里还有谁 |
| `GET /household_memberships`, `GET /household_memberships/{id}` | 你自己在家庭组中的成员身份：`household_id`、`role`、`accepted_at` |

```bash
curl "$WAYLOCK_API/households" -H "Authorization: Bearer $WAYLOCK_KEY"
```

## 套餐和用量，只读 {/* #plan-and-usage-read-only */}

两者都需要勾选**套餐和用量**（`usage:read`），除 `GET` 以外的方法都返回 `405`。

| 地址 | 包含的内容 |
|---|---|
| `GET /plan`, `GET /plan/{id}` | 你的套餐：`plan_code`（`free`、`pro`、`family` 或其他代码）、`plan_name`、`source`（`play`、`polar`、`admin` 或 `referral`）、你的 `ai_level`（`spark`、`pulse` 或 `surge`）、`starts_at`、`ends_at` |
| `GET /usage`, `GET /usage/{id}` | 你的用量：`period` 是 UTC 日期或月份，`kind` 是统计的项目（例如 `route_requests` 或 `ai_calls`），`count` 是到目前为止的次数 |
| `GET /token` | 这个请求所用的密钥是什么，拥有哪些权限。不需要任何勾选项（[示例](./access-keys.md#checking-what-a-key-can-do)） |

```bash
curl "$WAYLOCK_API/usage" -H "Authorization: Bearer $WAYLOCK_KEY"
```

这里绝不会有付款、购买令牌或 Polar 的订阅详情。
