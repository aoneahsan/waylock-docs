---
id: api
title: Waylock API
description: Waylock の REST API。ベース URL、Authorization ヘッダー、応答の形、エラー、カーソルによるページ送り、レート制限と、curl の例を付けた全リソースの説明。
sidebar_label: API
sidebar_position: 3
slug: /developers/api
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Waylock API

<GuideByline path="/guide/developers/api/" />

**Waylock API は、自分の場所、ルート計画、停車地、旅程の停車リクエストを扱う、JSON の REST API です。** どのリクエストにも[アクセスキー](./access-keys.md)を付け、1つのベース URL に送ります。

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1
```

すべてのアドレスと項目は [OpenAPI ドキュメント](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json)に書いてあり、API が実際に使う項目の一覧から作られています。キーは不要で、[Markdown 版](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.md)もあります。下の例では、先にシェル変数を2つ設定します。

```bash
export WAYLOCK_API="https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1"
export WAYLOCK_KEY="wl_pat_…"   # from Other apps → Access keys
```

## リクエストに認証を付ける {/* #signing-requests */}

キーを Bearer トークンとして送ります。

```bash
curl "$WAYLOCK_API/routes" -H "Authorization: Bearer $WAYLOCK_KEY"
```

リクエストはあなたとして動作します。見えるのは、キーにチェックを入れた部分の、Waylock で自分に見える行だけです。ほかの人のものは何も見えません。接続したアシスタントのログイン用トークンも使えますが、アシスタントは普通、[MCP](./assistants.md) から入ります。

本文は `Content-Type: application/json` の JSON で、64 KB までです。リソースの一覧にない項目は、無視せずに拒否します。

## 返ってくるもの {/* #what-comes-back */}

1件の記録は `data` の中に入ります。

```json
{ "data": { "id": "9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70", "label": "Depot gate B", "source": "manual" } }
```

一覧は1ページずつ、`meta` と一緒に返ります。

```json
{ "data": [ { "id": "…" }, { "id": "…" } ], "meta": { "next_cursor": "eyJyIjoi…", "limit": 20 } }
```

作成すると `201` と新しい記録が返ります。削除すると本文なしの `204` が、アシスタントからの依頼なら `202` が返ります（[削除](#deleting)を参照）。

## エラー {/* #errors */}

エラーはすべて同じ形です。`message` は、人に見せられる文です。お問い合わせのときは `correlation_id` を書いてください。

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

| ステータス | `code` | 起きるとき |
|---|---|---|
| 400 | `invalid_request` | 項目が足りない、許可されていない、形が違う（1つずつ `details.issues` に入ります）、本文が JSON ではない、関連する記録が自分のものではない、カーソルの期限が切れた |
| 401 | `invalid_token` | キーがない、または間違っている、期限切れ、削除済み |
| 403 | `scope_required` | キーにこのチェックがない。必要なチェックは `details.scope` に入ります |
| 404 | `not_found` | その ID の記録が自分のアカウントにない。ほかの人の ID や、形の正しくない ID も同じです |
| 405 | `method_not_allowed` | アドレスはあるが、そのメソッドは使えない。たとえば `/households` への `POST` |
| 409 | `conflict` | 旅程のルールで変更が拒否された。たとえば、終わった計画への停車地の追加。どのルールかは `message` に書いてあります |
| 413 | `payload_too_large` | 本文が 64 KB を超えている |
| 429 | `rate_limited` | リクエストが多すぎる。`Retry-After` の秒数だけ待ってください |
| 500 | `internal` | 私たちの側で問題が起きた |

## 結果のページ送り {/* #pages-of-results */}

一覧は、`limit` で1〜50を指定しないかぎり、20件を返します。続きがあるときは、`meta.next_cursor` にカーソルが入ります。同じ条件で `cursor` として送り返してください。`null` なら、すべて受け取っています。

```bash
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50&cursor=eyJyIjoi…" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
```

カーソルは15分間、作ったときと同じ条件でだけ使えます。それを過ぎたら、カーソルなしで最初からやり直してください。使える並び順は `sort` に、絞り込みは `field.eq=value` の形で、下の各一覧に書いてあります。

## レート制限 {/* #rate-limits */}

- キーやアシスタントごとに **1分120件**。
- **1日のリクエスト**は、すべてのキーとアシスタントを合わせて、無料プラン 5,000、Pro 50,000、ファミリー 100,000。UTC の午前0時に数え直します。

応答には `RateLimit-Limit`、`RateLimit-Remaining`、`RateLimit-Reset`（2つの上限のうち、厳しいほうが数え直しになるまでの秒数）が付きます。`429` には `Retry-After` も付きます。拒否されたリクエストも数に入るため、間を置かずに再試行を繰り返すと、拒否が続きます。

## 削除 {/* #deleting */}

**削除**にチェックのあるキーで `DELETE` を送ると、記録はすぐに消え、`204` が返ります。

アシスタントが削除を依頼したときは、すぐには何も消えません。API は `202` を返します。

```json
{
  "data": {
    "status": "pending_confirmation",
    "confirm_url": "https://waylock.aoneahsan.com/developers/confirm/2d7c9e14-5a3b-4f86-8e0d-b1c4a7f3e952",
    "expires_at": "2026-11-21T10:22:00.000Z"
  }
}
```

本人がリンクを開き、削除を依頼されたものを見て、**削除する**か**残す**を選びます。10分たつと依頼は終了し、何も削除されません。くわしくは[アシスタント](./assistants.md#deletes-wait-for-your-yes)にあります。

## 位置 {/* #locations */}

`origin`、`destination`、停車地の `place_snapshot`、停車リクエストの `chosen_place` は、アプリと同じ形の位置です。Google の場所か、自分のピンのどちらかです。

```json
{ "kind": "google_place", "placeId": "ChIJdd4hrwug2EcRmSrV3Vo6llI", "userLabel": "Depot" }
{ "kind": "manual", "lat": 51.5072, "lng": -0.1276, "userLabel": "Back gate" }
```

`userLabel` は省略できます。位置は自分の記録なので API で返りますが、[Webhook](./webhooks.md) に入ることは決してありません。

## 保存した場所 {/* #saved-places */}

保存した名前とピンを、新しい順に返します。`kind` はいつも `custom`（自分で保存した場所）です。`source` は、ピンなら `manual`（`latitude` と `longitude` を送ります）、Google の場所なら `google_place`（`place_id` を送ります）です。

- **アドレス:** `GET /places` · `POST /places` · `GET`、`PATCH`、`DELETE /places/{id}`
- **並び順:** `-created_at`（初期設定）、`created_at`
- **項目:** `id`、`kind`、`label`、`source`、`place_id`、`latitude`、`longitude`、`created_at`、`updated_at`
- **送るもの:** 必須は `label`（120文字まで）と `source`。任意は `place_id`、`latitude`、`longitude`

```bash
curl -X POST "$WAYLOCK_API/places" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"label": "Depot gate B", "source": "manual", "latitude": 53.4794, "longitude": -2.2453}'
```

## ルート計画 {/* #route-plans */}

配達、旅程、シンプルなルートを、新しい順に返します。`kind` は `simple`、`delivery`、`trip` のどれかで、あとから変わりません。`status` は一方向に進みます。`draft` → `active`（開始）→ `completed`（完了）で、どこからでも `archived` にできます。新しい計画は `draft` か `active` で始まります。出発地と目的地を変えられるのは、下書きのあいだだけです。`settings` には、アプリが保存した計画の設定がそのまま入ります。自分で書く前に、アプリで作った計画を読んでみてください。`optimisation_version` は、順番を最適化した回数です。

- **アドレス:** `GET /routes` · `POST /routes` · `GET`、`PATCH`、`DELETE /routes/{id}`
- **絞り込み:** `status.eq`
- **並び順:** `-created_at`（初期設定）、`created_at`
- **項目:** `id`、`kind`、`status`、`origin`、`destination`、`settings`、`optimisation_version`、`created_at`、`updated_at`
- **送るもの:** 必須は `kind` と `origin`。任意は `status`、`destination`（最後の停車地で終わるときは省きます）、`settings`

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

上の例では `settings` を省いています。実際にはどの計画にも、アプリと同じ形で入っています。

配達を完了にするには:

```bash
curl -X PATCH "$WAYLOCK_API/routes/6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

## 停車地 {/* #stops */}

ルート計画の停車地です。`seq` は計画の中での停車地の番号で、0から始まり、Waylock が決めます。新しい停車地は、下書きか開始済みの計画の最後に、`pending` として加わります。1つの計画に入るのは100か所までです。`constraints` には、固定した位置と時間帯が、アプリが保存したまま入ります。結果は1回だけ、`pending` から `delivered`、`failed`、`skipped` のどれかに変えられ、その時刻が `completed_at` に残ります。結果が付いた停車地は確定で、変更、移動、削除はできません。停車地はほかの計画へ移せません。移したいときは、削除してから別の計画に追加してください。結果待ちの停車地を削除すると、番号は詰まります。

- **アドレス:** `GET /stops` · `POST /stops` · `GET`、`PATCH`、`DELETE /stops/{id}`
- **絞り込み:** `plan_id.eq`
- **並び順:** `seq`、`-seq`、`created_at`、`-created_at`
- **項目:** `id`、`plan_id`、`seq`、`place_snapshot`、`constraints`、`status`、`completed_at`、`created_at`、`updated_at`
- **送るもの:** 必須は `plan_id` と `place_snapshot`。任意は `constraints` と、結果を付けるときの `status`

配達の最後に1件追加するには:

```bash
curl -X POST "$WAYLOCK_API/stops" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24", "place_snapshot": {"kind": "manual", "lat": 53.4668, "lng": -2.3197, "userLabel": "Unit 4, Trafford Park"}}'
```

配達済みにするには:

```bash
curl -X PATCH "$WAYLOCK_API/stops/c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "delivered"}'
```

## 旅程の停車リクエスト {/* #trip-stop-requests */}

旅程の途中で頼んだ停車地を、古い順に返します。たとえば、50〜60 km 先の給油です。`anchor` は範囲を測り始める場所で、旅程の出発地なら `origin`、前の停車地なら `previous_stop` です。`chosen_place` には、場所を選んだあと、その場所が入ります。

- **アドレス:** `GET /trip_requests` · `POST /trip_requests` · `GET`、`PATCH`、`DELETE /trip_requests/{id}`
- **絞り込み:** `plan_id.eq`
- **並び順:** `created_at`（初期設定）、`-created_at`
- **項目:** `id`、`plan_id`、`seq`、`query`、`range_start_meters`、`range_end_meters`、`anchor`、`chosen_place`、`created_at`、`updated_at`
- **送るもの:** 必須は `plan_id`、`seq`（0〜99）、`query`（120文字まで）、`range_start_meters`、`range_end_meters`、`anchor`。任意は `chosen_place`

```bash
curl -X POST "$WAYLOCK_API/trip_requests" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "b85d2c6f-1e4a-4b37-9c08-7f3e2a1d6b59", "seq": 0, "query": "fuel", "range_start_meters": 50000, "range_end_meters": 60000, "anchor": "origin"}'
```

## ファミリー（読み取り専用） {/* #family-read-only */}

ファミリーグループにはほかの人も関わるため、キーに何が書いてあっても、Waylock の外からは読み取り専用です。`POST`、`PATCH`、`DELETE` には `405` が返ります。どちらのアドレスにも、**ファミリー**のチェック（`family:read`）が必要です。

| アドレス | 内容 |
|---|---|
| `GET /households`、`GET /households/{id}` | ファミリーグループの `name`、`seat_limit`、その中での自分の `role`（`owner` か `member`）。ほかに誰がいるかは決して返しません |
| `GET /household_memberships`、`GET /household_memberships/{id}` | グループの中での自分の立場: `household_id`、`role`、`accepted_at` |

```bash
curl "$WAYLOCK_API/households" -H "Authorization: Bearer $WAYLOCK_KEY"
```

## プランと使用状況（読み取り専用） {/* #plan-and-usage-read-only */}

どちらにも**プランと使用状況**のチェック（`usage:read`）が必要で、`GET` 以外には `405` が返ります。

| アドレス | 内容 |
|---|---|
| `GET /plan`、`GET /plan/{id}` | プラン: `plan_code`（`free`、`pro`、`family` など）、`plan_name`、`source`（`play`、`polar`、`admin`、`referral`）、`ai_level`（`spark`、`pulse`、`surge`）、`starts_at`、`ends_at` |
| `GET /usage`、`GET /usage/{id}` | 使用回数: `period` に UTC の日か月、`kind` に数えたもの（`route_requests` や `ai_calls` など）、`count` にこれまでの回数 |
| `GET /token` | このリクエストのキーの種類と、持っているスコープ。チェックは不要です（[例](./access-keys.md#checking-what-a-key-can-do)） |

```bash
curl "$WAYLOCK_API/usage" -H "Authorization: Bearer $WAYLOCK_KEY"
```

支払い、購入トークン、Polar の契約の詳細は、ここには決して出ません。
