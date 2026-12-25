---
id: webhooks
title: "Waylock Webhook"
description: "Waylock 能发送的每一种事件，附示例内容；怎样核对 Standard Webhooks 签名，重试的时间安排，以及怎样暂停或移除地址。"
sidebar_label: Webhook
sidebar_position: 5
slug: /developers/webhooks
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Webhook

<GuideByline path="/guide/developers/webhooks/" />

**有事发生时，比如某个站点标为已送达，Waylock 会向你的地址发送一条带签名的消息**。你的系统先核对签名，再用[访问密钥](./access-keys.md)获取需要的内容。地址在[其他应用](https://waylock.aoneahsan.com/account/apps)的 **Webhook** 部分添加。

## 添加地址 {/* #adding-an-address */}

1. 选择**添加地址**。
2. 输入完整的 `https://` 地址，端口为 443 或 8443，其中不能带用户名或密码，例如 `https://hooks.your-depot.co.uk/waylock`。
3. 需要的话加上备注，再在**何时发送**中至少选择一个事件。
4. **包含写入的内容**请保持关闭，除非你的系统需要它加上的那几个值（见[下文](#include-what-was-written)）。
5. 复制签名密钥。它以 `whsec_` 开头；和访问密钥一样，只有在登录后的十分钟内才能再次显示。

Waylock 只向公网地址发送。私有网络内部、Waylock 自己的域名或 Supabase 上的地址都会被拒绝。

## 消息是什么样子 {/* #what-a-message-looks-like */}

每条消息都是带 JSON 正文的 `POST`：

```http
POST /waylock HTTP/1.1
Host: hooks.your-depot.co.uk
Content-Type: application/json
User-Agent: Waylock-Webhooks/1.0
webhook-id: msg_5f0c9e2a7d4b4c1e9a3f6b8d2e1c0a97
webhook-timestamp: 1795262340
webhook-signature: v1,8tC2E4IKZaHvrmiNT9dVPWEs66ahjoxXaNmcQiUv9nk=

{"type":"stop.delivered","timestamp":"2026-11-21T11:59:00.412Z","data":{"id":"0b9d4f6e-3c2a-4e71-8f5d-9a1b2c3d4e5f","kind":"stop","occurred_at":"2026-11-21T11:59:00.412Z"}}
```

`data` 带有记录的 `id`、它的 `kind` 和 `occurred_at`。除非你勾选**包含写入的内容**，否则不含其他内容。不管是否勾选，消息中都绝不会有坐标。

每次重试以及选择**重新发送**时，`webhook-id` 都不变，所以你的系统如果已经收到过，可以忽略重复的那条。

## 事件 {/* #events */}

| 事件 | 何时发送 | `data.kind` | `data.id` 是 |
|---|---|---|---|
| `place.saved` | 保存了一个地点 | `place` | 该地点 |
| `place.updated` | 已保存的地点有更改 | `place` | 该地点 |
| `place.removed` | 删除了已保存的地点 | `place` | 该地点 |
| `route.planned` | 创建了路线安排 | `route` | 该路线安排 |
| `route.started` | 路线安排开始（`status` 变为 `active`） | `route` | 该路线安排 |
| `route.updated` | 路线安排有其他任何更改，包括归档 | `route` | 该路线安排 |
| `route.finished` | 路线安排完成（`status` 变为 `completed`） | `route` | 该路线安排 |
| `route.deleted` | 删除了路线安排 | `route` | 该路线安排 |
| `stop.delivered` | 待记录的站点标为已送达 | `stop` | 该站点 |
| `stop.failed` | 待记录的站点标为未能送达 | `stop` | 该站点 |
| `stop.skipped` | 跳过了待记录的站点 | `stop` | 该站点 |
| `household.member_joined` | 有人加入你的家庭组，或你加入了一个 | `household` | 该家庭组 |
| `household.member_left` | 有人离开你的家庭组，或你离开了一个 | `household` | 该家庭组 |
| `plan.changed` | 你的套餐有更改 | `plan` | 套餐记录 |
| `webhook.test` | 你选择了**发送测试** | | |

不管更改来自哪里，都会触发事件：应用、网站、密钥或助手。家庭组事件会发给家庭组的创建者和当事人，绝不写明是谁加入或离开。

默认情况下，每个事件发送的都是这样的精简消息：

```json
{"type":"route.started","timestamp":"2026-11-21T06:52:17.204Z","data":{"id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","kind":"route","occurred_at":"2026-11-21T06:52:17.204Z"}}
```

```json
{"type":"household.member_joined","timestamp":"2026-11-21T18:03:41.930Z","data":{"id":"e71a4c9b-0d2f-4b86-a3e5-9c1d7f2b6a04","kind":"household","occurred_at":"2026-11-21T18:03:41.930Z"}}
```

```json
{"type":"plan.changed","timestamp":"2026-11-21T09:15:02.118Z","data":{"id":"3b8e1f5a-6c2d-4a97-b0e4-d5f9a2c7e183","kind":"plan","occurred_at":"2026-11-21T09:15:02.118Z"}}
```

测试消息：

```json
{"type":"webhook.test","timestamp":"2026-11-21T10:30:00.000Z","data":{"message":"Test event"}}
```

### 包含写入的内容 {/* #include-what-was-written */}

为某个地址勾选后，它的消息会加上几个值：

| 部分 | 加上的内容 |
|---|---|
| 地点 | `label` |
| 路线安排 | `route_kind`（`simple`、`delivery` 或 `trip`）和 `status` |
| 站点 | `plan_id`、`seq` 和 `status` |
| 家庭组、套餐 | 无 |

```json
{"type":"stop.failed","timestamp":"2026-11-21T12:41:09.655Z","data":{"id":"c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37","kind":"stop","occurred_at":"2026-11-21T12:41:09.655Z","plan_id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","seq":4,"status":"failed"}}
```

```json
{"type":"place.saved","timestamp":"2026-11-21T08:02:33.071Z","data":{"id":"9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70","kind":"place","occurred_at":"2026-11-21T08:02:33.071Z","label":"Depot gate B"}}
```

绝不包含坐标、Google 地点 ID、起点或终点、站点的固定位置、包裹备注或照片、邮箱，或其他人的姓名。需要更多内容，请用密钥获取记录。

## 核对签名 {/* #checking-the-signature */}

Waylock 按 <NewTabLink href="https://www.standardwebhooks.com/" rel="noopener noreferrer nofollow">Standard Webhooks</NewTabLink> 的方式为每条消息签名。签名的文本依次是 `webhook-id`、一个点、`webhook-timestamp`、一个点，以及原始正文，与收到的内容完全一致。签名是这段文本的 HMAC-SHA256，所用的密钥是签名密钥中 `whsec_` 之后部分经 base64 解码的结果；签名再经 base64 编码，并加上前缀 `v1,`。更换签名密钥期间，`webhook-signature` 可能包含不止一个签名，用空格分隔；只要其中一个匹配，就接受这条消息。

请核对原始正文，绝不要核对解析后又重新写出的 JSON；时间戳与当前时间相差超过五分钟的，请拒绝。

### Node {/* #node */}

```js
import {createHmac, timingSafeEqual} from 'node:crypto';

/** True when a Waylock delivery is genuine and recent. `rawBody` is the exact text received. */
export function verifyWaylock(rawBody, headers, secret, now = Math.floor(Date.now() / 1000)) {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  const signatures = headers['webhook-signature'];
  if (!id || !timestamp || !signatures) return false;
  if (Math.abs(now - Number(timestamp)) > 300) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${rawBody}`).digest();
  return signatures.split(' ').some(part => {
    const [version, value] = part.split(',');
    if (version !== 'v1' || !value) return false;
    const given = Buffer.from(value, 'base64');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
```

### Python {/* #python */}

```python
import base64, hashlib, hmac, time

def verify_waylock(raw_body: bytes, headers, secret: str, now=None) -> bool:
    """True when a Waylock delivery is genuine and recent. raw_body is the exact bytes received."""
    msg_id = headers.get("webhook-id")
    timestamp = headers.get("webhook-timestamp")
    signatures = headers.get("webhook-signature")
    if not msg_id or not timestamp or not signatures:
        return False
    now = int(time.time()) if now is None else now
    if abs(now - int(timestamp)) > 300:
        return False
    key = base64.b64decode(secret.removeprefix("whsec_"))
    signed = f"{msg_id}.{timestamp}.".encode() + raw_body
    expected = base64.b64encode(hmac.new(key, signed, hashlib.sha256).digest()).decode()
    for part in signatures.split(" "):
        version, _, value = part.partition(",")
        if version == "v1" and hmac.compare_digest(value, expected):
            return True
    return False
```

### 用来测试的消息 {/* #a-message-to-test-against */}

把 `now` 设为 `1795262340`，并使用下面的示例签名密钥，上面两个函数对[前面展示的消息](#what-a-message-looks-like)都会返回 true：

```text
whsec_d2F5bG9jay1kb2NzLXNhbXBsZS1zaWduaW5nLXNlY3JldC0zMmIh
```

它不用于任何真实签名。只要改动正文中的一个字符，两个函数都会返回 false。

## 响应和重试 {/* #answering-and-retries */}

请在 10 秒内用任意 `2xx` 响应。其他响应，或者没有响应，都算一次失败。Waylock 会在 5 秒、5 分钟、30 分钟、2 小时、5 小时、10 小时和 10 小时后重试：一共八次，历时 27 小时多一点。如果响应 `410 Gone`，Waylock 会立即关闭这个地址。

连续五天失败的地址，会被 Waylock 关闭。那一行会显示**已被 Waylock 关闭**；请先修好地址，再选择**重新开启**。

每个地址的**发送记录**会显示每条消息、响应和第几次尝试，以及下次尝试的时间。**重新发送**会用同一个 `webhook-id` 再发一次。

## 更换签名密钥 {/* #replacing-the-secret */}

选择**更换签名密钥**。接下来的 24 小时内，每条消息都带有两个签名，新旧密钥各一个，这样你的系统可以切换而不漏掉消息。之后只用新密钥签名。

## 暂停或移除地址 {/* #pausing-or-removing-an-address */}

- **暂停**会让它停下。暂停期间不发送消息，也不排队。**重新开启**后，从那时起发送新事件。
- 选择**移除**，再按一次，就会删除地址。不会再向它发送任何内容。

免费版最多同时有 3 个 Webhook 地址，Pro 为 20 个，家庭版为 40 个。
