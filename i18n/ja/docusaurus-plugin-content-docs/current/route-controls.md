---
id: route-controls
title: Waylock のルートは、どう動く予定ですか？
description: "計画中の Waylock のルート操作の説明です。配達の停車地を固定する、距離の範囲で旅程の停車地を探す、曲がり間違いのあとに選ぶ、の3つです。"
sidebar_label: ルート操作
sidebar_position: 2
slug: /route-controls
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Waylock のルートは、どう動く予定ですか？

<GuideByline path="/guide/route-controls/" />

Waylock は、配達の停車地を固定し、旅程の停車地の範囲を選び、曲がり間違いのあとの動きを自分で決められるように作っています。実機での確認は、まだ済んでいません。もう使える手順だと考える前に、[公開状況を確認](./release-status.md)してください。

## 配達の停車地の位置を固定するには？ {/* #how-would-i-keep-a-delivery-stop-in-position */}

停車地の固定は、選んだ配達先の位置を保ったまま、決めた条件の中で、ほかの停車地をその周りに並べ替えるためのものです。見積もりの順番は、出発する前に、車を止めて確認してください。時間は見積もりです。

## 距離の範囲で停車地を選ぶには？ {/* #how-would-i-choose-a-stop-within-a-distance-range */}

旅程プランナーは、出発地か前の停車地からルートに沿って測った範囲の中で、条件に合う停車地を探すためのものです。ナビを始める前に、提案された場所とルートを確認してください。検索しても見つからないことがあります。

## 曲がり間違いのあとはどうなりますか？ {/* #what-would-happen-after-a-wrong-turn */}

Google Navigation SDK がナビの道を引き直しても、選んだルートは地図に重ねて残る設計です。そのため、戻る道と新しいルートを比べられます。選ぶ前に、車を止めてください。ルートの計算に失敗したときの正確な復帰手順は、実機でのテストがまだ必要です。

## このガイドで、手順と復帰方法はわかりますか？ {/* #what-steps-and-recovery-can-this-guide-give */}

まだわかりません。ドライバーが従える手順をガイドに書くには、停車地の固定、旅程プランナー、ルートの選択の実際の操作を、実機のテストで確かめる必要があります。ルートの計算に失敗したあとに何が安全に残るか、ドライバーがどう復帰するかも、確かめなければなりません。それまでは、[公開状況を確認](./release-status.md)してください。
