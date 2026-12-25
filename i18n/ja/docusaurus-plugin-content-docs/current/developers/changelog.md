---
id: changelog
title: Waylock 開発者向け変更履歴
description: "Waylock の API、アシスタント用 MCP アドレス、署名付き Webhook、2段階ログインの変更を、日付付きで新しい順に載せています。"
sidebar_label: 変更履歴
sidebar_position: 7
slug: /developers/changelog
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# 開発者向け変更履歴

<GuideByline path="/guide/developers/changelog/" />

外部のアプリが Waylock で使えるものの変更を、新しい順に載せています。今動いている API の内容は、いつも [OpenAPI ドキュメント](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json)にあります。

## 2026年11月21日 {/* #21-november-2026 */}

最初のバージョン `v1` を公開しました。

- **API**（`https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1`）: 保存した場所、ルート計画、停車地、旅程の停車リクエストを読み取り、変更、削除できます。ファミリーと、プランと使用状況は読み取りだけです。[API](./api.md)
- **アクセスキー**（`wl_pat_…`）: 部分ごとに「読み取り」「変更」「削除」のチェックを選べます。変更ができるキーには、必ず期限があります。[アクセスキー](./access-keys.md)
- **MCP**（`https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp`）: Claude、ChatGPT、Claude Code、Cursor 用です。アシスタントからの削除は、あなたの承認を10分間待ちます。[アシスタント](./assistants.md)
- **Webhook**: 14のイベントと `webhook.test`。署名は Standard Webhooks の方式です。[Webhook](./webhooks.md)
- **2段階ログイン**: ウェブサイトと Android アプリで使えます。リカバリーコードは10個で、希望すればブラウザやスマホを7日間記憶できます。[2段階ログイン](./two-step-sign-in.md)
- カレンダーフィードはありません。ルート計画には日付がないためです。
