---
id: verify
title: "检查 Waylock 授权"
description: "任何人都可以检查 Waylock 白标授权：用授权密钥，或用授权版本所在的域名。这里也说明授权服务会给出怎样的答复。"
sidebar_label: 检查授权
sidebar_position: 5
slug: /white-label/verify
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# 检查 Waylock 授权

<GuideByline path="/guide/white-label/verify/" />

每个授权版本都有一个以 `WAYLOCK-` 开头的授权密钥，并在 `/.well-known/waylock-white-label-license.json` 提供授权文件。验证由我们的授权服务进行。

## 用密钥检查 {/* #by-key */}

在[验证授权](https://waylock.aoneahsan.com/verify-license)页面输入密钥。答复是以下之一：有效、已付款但尚未部署、已撤销、没有使用这个密钥的授权，或不是 Waylock 密钥。有效的授权会显示被授权的公司、域名、签发日期和更新截止日期。绝不显示邮箱或价格。

## 用域名检查 {/* #by-domain */}

在同一页面选择**域名**，输入不带 `https://` 的地址。我们的授权服务会读取该域名的授权文件，并检查其中写明的密钥。结果会说明这个域名持有有效授权、授权写的是另一个域名、没有授权文件，还是无法访问。

## 在应用中 {/* #in-the-app */}

授权版本每次启动时，都会检查一次自己的密钥。如果授权已撤销，或不涵盖它所运行的地址，应用会显示通知并暂停。已保存的内容都不会删除。网络故障绝不会让应用暂停；下次启动时会再检查。
