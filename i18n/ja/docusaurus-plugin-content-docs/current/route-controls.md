---
id: route-controls
title: "Waylock のルート操作は、どう動きますか？"
description: "Waylock のルート操作の説明です。配達の停車地を固定する、距離の範囲で旅程の停車地を探す、曲がり間違いのあとに選ぶ、の3つです。"
sidebar_label: ルート操作
sidebar_position: 2
slug: /route-controls
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Waylock のルート操作は、どう動きますか？

<GuideByline path="/guide/route-controls/" />

Waylock では、配達の停車地を固定し、旅程の停車地の範囲を選び、曲がり間違いのあとの動きを自分で決められます。一部の操作は、実機での確認がまだ終わっていません。頼りにする前に、[公開状況を確認](./release-status.md)してください。

## 配達の停車地の位置を固定するには？ {/* #how-would-i-keep-a-delivery-stop-in-position */}

停車地を固定すると、選んだ配達先の位置を保ったまま、決めた条件の中で、ほかの停車地がその周りに並べ替えられます。見積もりの順番は、出発する前に、車を止めて確認してください。時間は見積もりです。

## 距離の範囲で停車地を選ぶには？ {/* #how-would-i-choose-a-stop-within-a-distance-range */}

旅程プランナーは、出発地か前の停車地からルートに沿って測った範囲の中で、条件に合う停車地を探します。ナビを始める前に、提案された場所とルートを確認してください。検索しても見つからないことがあります。

## 曲がり間違いのあとはどうなりますか？ {/* #what-would-happen-after-a-wrong-turn */}

Google Navigation SDK がナビの道を引き直しても、選んだルートは地図に重ねて残る設計です。そのため、戻る道と新しいルートを比べられます。選ぶ前に、車を止めてください。ルートの計算に失敗したときの正確な復帰手順は、実機でのテストがまだ必要です。

## このガイドで、手順と復帰方法はわかりますか？ {/* #what-steps-and-recovery-can-this-guide-give */}

[ガイドのホーム](/)で、初めての配達、初めての旅程、曲がり間違いのあとの選び方を、画面ごとに説明しています。ルートの計算に失敗したときにどうするかは、実機でまだ確認していません。それまでは、選ぶ前に車を止め、[公開状況を確認](./release-status.md)してください。
