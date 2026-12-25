---
id: webhooks
title: Waylock の Webhook
description: "Waylock が送れるすべてのイベントと例、Standard Webhooks の署名の確認方法、再送の間隔、アドレスの一時停止と削除。"
sidebar_label: Webhook
sidebar_position: 5
slug: /developers/webhooks
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Webhook

<GuideByline path="/guide/developers/webhooks/" />

**停車地が配達済みになったときなどに、Waylock があなたのアドレスへ署名付きのメッセージを送ります。** 受け取った側は署名を確かめてから、必要な情報を[アクセスキー](./access-keys.md)で取得します。アドレスは、[他のアプリ](https://waylock.aoneahsan.com/account/apps)の **Webhook** で追加します。

## アドレスを追加する {/* #adding-an-address */}

1. **アドレスを追加**を選びます。
2. ポート443か8443の、`https://` から始まる完全なアドレスを入力します。ユーザー名やパスワードは含めません。たとえば `https://hooks.your-depot.co.uk/waylock` です。
3. 必要ならメモを付け、**送るタイミング**でイベントを1つ以上選びます。
4. **入力した内容を含める**は、追加される数項目が必要なシステムでないかぎり、オフのままにします（[下](#include-what-was-written)を参照）。
5. 署名シークレットをコピーします。`whsec_` で始まり、キーと同じように、次に表示できるのはログインから10分以内だけです。

Waylock が送るのは、公開アドレスだけです。プライベートネットワークの中、Waylock 自身のドメイン、Supabase のアドレスは拒否します。

## メッセージの形 {/* #what-a-message-looks-like */}

どのメッセージも、JSON の本文を持つ `POST` です。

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

`data` に入るのは、記録の `id`、`kind`、`occurred_at` です。**入力した内容を含める**にチェックを入れないかぎり、ほかには何も入りません。座標は、チェックの有無にかかわらず、決してメッセージに入りません。

`webhook-id` は、再送のときも、**もう一度送る**を選んだときも変わりません。受け取り済みのメッセージは、自分のシステムで無視できます。

## イベント {/* #events */}

| イベント | 送るとき | `data.kind` | `data.id` が指すもの |
|---|---|---|---|
| `place.saved` | 場所が保存された | `place` | その場所 |
| `place.updated` | 保存した場所が変わった | `place` | その場所 |
| `place.removed` | 保存した場所が削除された | `place` | その場所 |
| `route.planned` | ルート計画が作られた | `route` | その計画 |
| `route.started` | 計画が始まった（`status` が `active` になる） | `route` | その計画 |
| `route.updated` | 計画のほかの内容が変わった（アーカイブを含む） | `route` | その計画 |
| `route.finished` | 計画が完了した（`status` が `completed` になる） | `route` | その計画 |
| `route.deleted` | 計画が削除された | `route` | その計画 |
| `stop.delivered` | 結果待ちの停車地が配達済みになった | `stop` | その停車地 |
| `stop.failed` | 結果待ちの停車地が「配達できず」になった | `stop` | その停車地 |
| `stop.skipped` | 結果待ちの停車地がスキップされた | `stop` | その停車地 |
| `household.member_joined` | 誰かがファミリーグループに参加した、または自分が参加した | `household` | そのグループ |
| `household.member_left` | 誰かがファミリーグループから抜けた、または自分が抜けた | `household` | そのグループ |
| `plan.changed` | プランが変わった | `plan` | そのプランの記録 |
| `webhook.test` | **テストを送る**を選んだ | | |

アプリ、ウェブサイト、キー、アシスタント、どこで変えてもイベントは送られます。ファミリーグループのイベントは、グループの所有者と本人に届きますが、誰が参加したか、抜けたかは書かれません。

どのイベントも、初期設定ではこの短い形で送ります。

```json
{"type":"route.started","timestamp":"2026-11-21T06:52:17.204Z","data":{"id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","kind":"route","occurred_at":"2026-11-21T06:52:17.204Z"}}
```

```json
{"type":"household.member_joined","timestamp":"2026-11-21T18:03:41.930Z","data":{"id":"e71a4c9b-0d2f-4b86-a3e5-9c1d7f2b6a04","kind":"household","occurred_at":"2026-11-21T18:03:41.930Z"}}
```

```json
{"type":"plan.changed","timestamp":"2026-11-21T09:15:02.118Z","data":{"id":"3b8e1f5a-6c2d-4a97-b0e4-d5f9a2c7e183","kind":"plan","occurred_at":"2026-11-21T09:15:02.118Z"}}
```

テストのメッセージ:

```json
{"type":"webhook.test","timestamp":"2026-11-21T10:30:00.000Z","data":{"message":"Test event"}}
```

### 入力した内容を含める {/* #include-what-was-written */}

アドレスのこの項目にチェックを入れると、メッセージに数項目が加わります。

| 部分 | 加わるもの |
|---|---|
| 場所 | `label` |
| ルート計画 | `route_kind`（`simple`、`delivery`、`trip`）と `status` |
| 停車地 | `plan_id`、`seq`、`status` |
| ファミリーグループ、プラン | なし |

```json
{"type":"stop.failed","timestamp":"2026-11-21T12:41:09.655Z","data":{"id":"c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37","kind":"stop","occurred_at":"2026-11-21T12:41:09.655Z","plan_id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","seq":4,"status":"failed"}}
```

```json
{"type":"place.saved","timestamp":"2026-11-21T08:02:33.071Z","data":{"id":"9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70","kind":"place","occurred_at":"2026-11-21T08:02:33.071Z","label":"Depot gate B"}}
```

座標、Google の場所 ID、出発地と目的地、停車地の固定した位置、荷物のメモや写真、メールアドレス、ほかの人の名前は、決して入りません。それ以上の情報が必要なときは、キーで記録を取得してください。

## 署名を確認する {/* #checking-the-signature */}

Waylock は、すべてのメッセージに <NewTabLink href="https://www.standardwebhooks.com/" rel="noopener noreferrer nofollow">Standard Webhooks</NewTabLink> の方式で署名します。署名の対象は、`webhook-id`、ドット、`webhook-timestamp`、ドット、受け取ったままの本文を、この順につないだ文字列です。シークレットの `whsec_` より後ろを base64 でデコードしたものを鍵にして HMAC-SHA256 を計算し、結果を base64 でエンコードして、先頭に `v1,` を付けます。シークレットの入れ替え中は、`webhook-signature` に空白区切りで複数の署名が入ることがあります。どれか1つが一致すれば受け入れてください。

確認には、受け取ったままの本文を使います。JSON として読み込んで書き直したものは使わないでください。今の時刻から5分以上ずれたタイムスタンプは拒否してください。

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

### テスト用のメッセージ {/* #a-message-to-test-against */}

`now` を `1795262340` にして、次の見本のシークレットを使うと、上の2つの関数は[先ほどのメッセージ](#what-a-message-looks-like)に対して true を返します。

```text
whsec_d2F5bG9jay1kb2NzLXNhbXBsZS1zaWduaW5nLXNlY3JldC0zMmIh
```

実際のものには何も署名していません。本文を1文字変えると、どちらも false を返します。

## 応答と再送 {/* #answering-and-retries */}

10秒以内に `2xx` のどれかを返してください。それ以外の応答や、応答がないときは失敗です。Waylock は5秒、5分、30分、2時間、5時間、10時間、10時間の間隔で送り直します。合わせて8回、27時間あまりです。`410 Gone` を返すと、Waylock はそのアドレスをすぐに停止します。

5日間失敗が続いたアドレスは、Waylock が停止します。その行に **Waylock が停止しました**と表示されます。アドレスを直してから、**再開する**を選んでください。

アドレスごとの**送信ログ**には、すべてのメッセージ、応答、何回目か、次に送る時刻が表示されます。**もう一度送る**を選ぶと、同じ `webhook-id` で送り直します。

## シークレットを入れ替える {/* #replacing-the-secret */}

**シークレットを入れ替える**を選びます。そのあと24時間は、新旧両方のシークレットによる2つの署名がメッセージに付くので、1通も落とさずに切り替えられます。それを過ぎると、新しいシークレットだけで署名します。

## アドレスの一時停止と削除 {/* #pausing-or-removing-an-address */}

- **一時停止**を押すと止まります。そのあいだは何も送らず、送信待ちにも入れません。**再開する**を押すと、それから起きるイベントを送ります。
- **削除**を押し、もう一度押すと、アドレスが削除されます。もう何も送りません。

同時に持てる Webhook アドレスは、無料プランで3個、Pro で20個、ファミリーで40個です。
