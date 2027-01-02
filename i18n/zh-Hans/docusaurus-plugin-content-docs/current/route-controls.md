---
id: route-controls
title: "Waylock 的路线操作怎样运作？"
description: "Waylock 的路线操作怎样运作：固定配送站点，在距离范围内查找行程站点，以及走错路口后由你选择接下来怎么走。"
sidebar_label: 路线操作
sidebar_position: 2
slug: /route-controls
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Waylock 的路线操作怎样运作？

<GuideByline path="/guide/route-controls/" />

Waylock 让你把配送站点固定在原位，为行程站点选择距离范围，并在走错路口后决定怎么走。其中部分操作还没有完成在真机上的检查。在依赖某项操作之前，请先[查看发布状态](./release-status.md)。

## 怎样让配送站点留在原位？ {/* #how-would-i-keep-a-delivery-stop-in-position */}

站点锁定让一个选定的配送站点留在原位，其他站点则在你设的限制内，围绕它重新排序。出发之前，请在停车时查看预估顺序。时间都是估算。

## 怎样在距离范围内选站点？ {/* #how-would-i-choose-a-stop-within-a-distance-range */}

行程规划从起点或上一个站点沿路线量起，在一段范围内找到合适的站点。开始导航前，请核对建议的地点和路线。搜索也可能没有匹配的结果。

## 走错路口后会怎样？ {/* #what-would-happen-after-a-wrong-turn */}

按照设计，Google Navigation SDK 可能会让自己的导航改道，而你选的路线仍叠加在地图上，这样你可以比较返回的路和新路线。请停好车再选择。路线计算失败时具体怎样恢复，还需要在设备上测试。

## 这篇指南能给出哪些步骤和恢复方法？ {/* #what-steps-and-recovery-can-this-guide-give */}

[指南首页](/)逐个界面讲解第一次配送、第一次行程，以及走错路口后的选择。路线计算失败时该怎么做，还没有在真机上检查过。在那之前，请停好车再选择，并[查看发布状态](./release-status.md)。
