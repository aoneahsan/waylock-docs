---
id: setup
title: "从付款到上线"
description: "Waylock 白标授权付款确认之后的工作顺序：从品牌和你的域名，到你自己的 Google Play 上架页面，再到最后的部署。"
sidebar_label: 从付款到上线
sidebar_position: 3
slug: /white-label/setup
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# 从付款到上线

<GuideByline path="/guide/white-label/setup/" />

请从付款页面出发，用银行转账付到我们的 Wise 账户，并把转账参考号发给我们。我们确认收到转账之后，使用权才开始，而不是你从付款页面回到网站的时候。授权邮件里有你的密钥和证书。

## 工作顺序 {/* #the-order-of-work */}

1. **品牌**。我们通过邮件与你商定应用名称、图标、颜色，以及司机所用页面的域名。
2. **你的版本**。Android 版本和商店上架页面，由我们和你一起准备。
3. **你的 Google Play 上架页面**。你在自己的 Google Play 开发者账户下发布应用。Google 按自己的时间安排审核。
4. **部署**。我们把服务和页面部署到你的域名，授权文件放在 `/.well-known/waylock-white-label-license.json`。

这里不承诺上线日期：进度取决于 Google Play 的审核和你自己的决定。如果需要书面约定日期，请在[定制工作页面](https://waylock.aoneahsan.com/white-label/custom-work)提出。
