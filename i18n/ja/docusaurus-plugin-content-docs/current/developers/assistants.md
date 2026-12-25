---
id: assistants
title: "Claude や ChatGPT を Waylock につなぐ"
description: アシスタントに Waylock の MCP アドレスを追加し、できることを Waylock のページで承認し、頼まれた削除を確認し、「他のアプリ」から切断する方法。
sidebar_label: アシスタント
sidebar_position: 4
slug: /developers/assistants
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# アシスタント

<GuideByline path="/guide/developers/assistants/" />

**Claude、ChatGPT、コーディングツールは、Waylock の MCP アドレスを通じて、あなたのルートで計画を立てられます。** Waylock のページで1つずつ承認し、できることを選びます。アクセスキーは要りません。

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp
```

同じアドレスは、[他のアプリ](https://waylock.aoneahsan.com/account/apps)の**アシスタント**にもあり、ボタンでコピーできます。

## 接続する {/* #connecting-one */}

| アシスタント | 手順 |
|---|---|
| Claude | Settings → Connectors → **Add custom connector** の順に開きます。アドレスを貼り付けて、名前を Waylock にします。Claude が Waylock のページを開くので、できることを選んで**許可**を押します。 |
| ChatGPT | Settings → Connectors → **Create** の順に開きます（求められたら developer mode をオンにします）。アドレスを貼り付け、OAuth を選んで保存します。ChatGPT が Waylock のページを開くので、できることを選んで**許可**を押します。 |
| Claude Code | 下のコマンドをターミナルで実行し、Claude Code で `/mcp` と入力して `waylock` を選びます。ブラウザで Waylock のページが開くので、できることを選んで**許可**を押します。 |
| Cursor | Settings → MCP → **Add new MCP server** の順に開きます。Streamable HTTP を選び、アドレスを貼り付けます。Cursor が Waylock のページを開くので、できることを選んで**許可**を押します。 |

```bash
claude mcp add --transport http waylock https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp
```

## 許可をたずねるページ {/* #the-page-that-asks-you */}

Waylock のページには、アシスタントの名前、戻り先のアドレス、どのアカウントとして動作するかが表示されます。保存した場所、ルート計画、停車地、旅程の停車リクエストには**読み取り**、**変更**、**削除**の、ファミリーと、プランと使用状況には**読み取り**のチェックがあります。「読み取り」に1つ以上チェックを入れるか、**許可しない**を選んでください。

- 「削除」は、チェックを入れないかぎりオフです。チェックを入れても、削除のたびに Waylock であなたの承認を待ちます。
- [2段階ログイン](./two-step-sign-in.md)がオンのとき、記憶済みのブラウザなら、読み取り専用の許可にコードは要りません。「変更」か「削除」にチェックを入れると、コードをたずねます。
- プランで接続できるアシスタントをすべて使っているときは、ページにそう表示されます。先に「他のアプリ」で1つ削除してください。

Google のログイン、2段階ログインのコード、キー、支払い、自分の AI キー、ほかの人のルート計画は、アシスタントには決して読めません。

## アシスタントにできること {/* #what-an-assistant-can-do */}

使えるツールは、入れたチェックに合わせて決まります。部分ごとに1組ずつあります。

| ツール | できること |
|---|---|
| `list_places`、`list_routes`、`list_stops`、`list_trip_requests` | 1回に50件まで。次のページ用のカーソルが付きます。停車地と停車リクエストは `plan_id.eq`、ルート計画は `status.eq` で絞り込めます |
| `get_…` | ID を指定して1件を読む |
| `create_…`、`update_…` | 記録を作る、または変更する。[API](./api.md#route-plans) と同じ旅程のルールに従います |
| `prepare_delete_…` | 記録の削除をあなたに依頼する。承認するまで何も消えません |
| `list_households`、`list_household_memberships`、`list_plan`、`list_usage` と、それぞれの `get_…` | 読み取り専用。変更するツールはありません |

つまり、「この6件を火曜の配達の最後に追加して」「停車地4を『配達できず』にして」「今日、ルートのリクエストは何回使った？」といった頼みごとが、チェックを入れた範囲の中でできます。呼び出しはすべて、キーの分と合わせて、プランの1日のリクエストに数えます。

## 削除はあなたの承認を待つ {/* #deletes-wait-for-your-yes */}

アシスタントが場所、ルート計画、停車地、旅程の停車リクエストを削除しようとしても、準備だけで止まります。アシスタントは `https://waylock.aoneahsan.com/developers/confirm/<id>` の形のリンクを受け取り、あなたに渡します。

1. Waylock にログインした状態で、リンクを開きます。
2. **削除を依頼されたもの**を確認します。
3. **削除する**か**残す**を選びます。

依頼は、作られてから10分で終了します。何もしなければ、何も削除されません。やはり削除したいときは、アシスタントからもう一度依頼してください。待っている依頼は、「他のアプリ」の**承認待ち**に並ぶので、10分のあいだなら、あとから開くこともできます。

## 名前の変更と切断 {/* #renaming-or-disconnecting */}

許可したアシスタントは、すべて「他のアプリ」の**接続済み**に、接続した日と最終使用と一緒に並びます。

- **名前を変更**で、この一覧での名前を1〜60文字で付けられます。
- **削除**を押し、もう一度押すと切断します。会話の途中でも、もうアカウントにはアクセスできません。

ウェブサイトで削除すると Android アプリからも消え、その逆も同じです。
