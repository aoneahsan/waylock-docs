---
id: setup
title: 支払いから公開まで
description: "Waylock のホワイトラベルの支払いが確認されたあとの作業の順番。ブランドとドメインの決定から、自社の Google Play への掲載、サービスの設置まで。"
sidebar_label: 支払いから公開まで
sidebar_position: 3
slug: /white-label/setup
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# 支払いから公開まで

<GuideByline path="/guide/white-label/setup/" />

支払いのページから、私たちの Wise 口座へ銀行振込でお支払いいただき、振込の参照番号をお送りください。利用が始まるのは、私たちが入金を確認したときです。支払いのページからウェブサイトへ戻ったときではありません。ライセンスのメールに、キーと証明書が入っています。

## 作業の順番 {/* #the-order-of-work */}

1. **ブランド。** アプリ名、アイコン、色、ドライバー用ページのドメインを、メールで決めます。
2. **自社のビルド。** Android ビルドとストアの掲載内容を、一緒に準備します。
3. **Google Play への掲載。** 自社の Google Play デベロッパーアカウントで、アプリを公開していただきます。審査にかかる時間は Google が決めます。
4. **設置。** 指定のドメインにサービスとページを設置し、ライセンスファイルを `/.well-known/waylock-white-label-license.json` に置きます。

公開日はお約束していません。Google Play の審査と、ご自身の決定によって進み方が変わるためです。日付を書面で決めたいときは、[個別開発のページ](https://waylock.aoneahsan.com/white-label/custom-work)からご相談ください。
