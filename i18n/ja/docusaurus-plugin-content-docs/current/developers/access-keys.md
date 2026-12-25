---
id: access-keys
title: Waylock のアクセスキー
description: API 用の Waylock アクセスキーの作り方。読み取り、変更、削除の範囲と有効期間を選び、あとから表示、入れ替え、削除ができます。
sidebar_label: アクセスキー
sidebar_position: 2
slug: /developers/access-keys
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# アクセスキー

<GuideByline path="/guide/developers/access-keys/" />

**アクセスキーがあれば、表計算、スクリプト、配車ツールから、チェックを入れた範囲だけで、あなたとして [Waylock API](./api.md) を使えます。** キーは `wl_pat_…` の形です。[ウェブサイト](https://waylock.aoneahsan.com/account/apps)か Android アプリの**設定**から**他のアプリ**を開き、**アクセスキー**で作ります。

ツールごとに別のキーを使ってください。1つ削除しても、止まるのはそのツールだけです。

## キーを作る {/* #making-a-key */}

1. **キーを作る**を選びます。
2. **用途**に、「営業所の表計算」のような名前を付けます。ほかの人には見えません。
3. **できること**で、保存した場所、ルート計画、停車地、旅程の停車リクエストごとに、**読み取り**、**変更**、**削除**のチェックを入れます。ファミリーと、プランと使用状況にあるのは**読み取り**だけです。「読み取り」に1つ以上チェックを入れてください。
4. **有効期間**で、30日、90日、1年、**期限なし**から選びます。
5. キーを作り、コピーします。キーを作ったことはメールでお知らせします。キーそのものは決してメールに書きません。

「削除」は、チェックを入れないかぎりオフです。「変更」と「削除」が及ぶのは、自分の記録だけです。

**期限なしにできるのは、読み取り専用のキーだけです。** 「変更」か「削除」に1つでもチェックがあるキーは、30日、90日、1年のどれかで必ず終わります。期限なしにしようとしても、サーバーが拒否します。

## チェックごとに届くもの {/* #what-each-tick-reaches */}

| チェック | API での名前 | アドレス |
|---|---|---|
| 保存した場所 | `places:read`、`places:write`、`places:delete` | `/places` |
| ルート計画 | `routes:read`、`routes:write`、`routes:delete` | `/routes` |
| 停車地 | `stops:read`、`stops:write`、`stops:delete` | `/stops` |
| 旅程の停車リクエスト | `trip_requests:read`、`trip_requests:write`、`trip_requests:delete` | `/trip_requests` |
| ファミリー | `family:read` | `/households`、`/household_memberships` |
| プランと使用状況 | `usage:read` | `/plan`、`/usage` |

**変更**は `:write` のスコープで、作成と変更ができます。キーのチェックにないリクエストには `403` が返り、必要なスコープが `details.scope` に入ります。

## キーをもう一度表示する {/* #showing-a-key-again */}

新しいキーが表示されるのは1回だけです。そのあとは、ログインから10分以内なら**もう一度表示**を使えます。それより前にログインしていたときは、**もう一度ログイン**を求められ、終わると同じ行に戻ります。[2段階ログイン](./two-step-sign-in.md)がオンのときは、記憶済みのブラウザやスマホでも、キーの表示に新しいコードが必要です。

管理画面にキーが表示されることはありません。サポートに見えるのは、キーの名前、先頭の文字、チェック、日付です。Webhook アドレスは、ホスト名だけが見えます。

## キーを入れ替える {/* #replacing-a-key */}

**入れ替える**を選び、**新しいキーを作る**を押します。同じ名前と同じ範囲の新しいキーができます。古いキーは24時間使えて、そのあと止まります。止まる時刻は、その行に表示されます。古いキーに期限があったときは、新しいキーは入れ替えから90日で終わります。期限なしのキーは、期限なしの新しいキーに替わります。

## キーを削除する {/* #removing-a-key */}

**削除**を押し、もう一度押します。キーはすぐに止まり、次のリクエストには `401` が返ります。

## キーでできることを確認する {/* #checking-what-a-key-can-do */}

`GET /token` には、チェックは要りません。認証情報の種類、アカウント ID、持っているスコープが返ります。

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

「他のアプリ」の各行には、キーを作った日、最終使用、期限も表示されます。

## 持てるキーの数 {/* #how-many-you-can-have */}

同時に持てるキーは、無料プランで5個、Pro で25個、ファミリーで50個です。すべて使用中のときは、キーを1つ削除するか、[プランを見て](https://waylock.aoneahsan.com/plans)ください。上限の一覧は[概要](./index.md#limits-on-each-plan)にあります。

共有するコードや公開リポジトリに、キーを入れないでください。キーを持っている人は、あなたが削除するまで、チェックを入れたことを何でもできます。
