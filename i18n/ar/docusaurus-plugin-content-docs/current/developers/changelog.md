---
id: changelog
title: سجل تغييرات Waylock للمطوّرين
description: "تغييرات مؤرّخة في API وعنوان MCP للمساعدين ورسائل webhook الموقّعة وتسجيل الدخول بخطوتين في Waylock، الأحدث أولًا، لترى ما الذي تغيّر ومتى."
sidebar_label: سجل التغييرات
sidebar_position: 7
slug: /developers/changelog
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# سجل التغييرات للمطوّرين

<GuideByline path="/guide/developers/changelog/" />

تغييرات في ما تستطيع التطبيقات الخارجية الوصول إليه في Waylock، الأحدث أولًا. ويصف [مستند OpenAPI](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json) دائمًا API كما يعمل الآن.

## 21 نوفمبر 2026 {/* #21-november-2026 */}

بدأ تشغيل الإصدار الأول `v1`.

- **API** على العنوان `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1`: الأماكن المحفوظة وخطط المسارات والمحطات وطلبات محطات الرحلة للقراءة والتغيير والحذف، والعائلة والباقة والاستخدام للقراءة. [مرجع API](./api.md)
- **مفاتيح الوصول** (`wl_pat_…`) مع مربعات القراءة والتغيير والحذف لكل جزء. والمفتاح الذي يستطيع التغيير له دائمًا تاريخ انتهاء. [مفاتيح الوصول](./access-keys.md)
- **MCP** على العنوان `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp` لـClaude وChatGPT وClaude Code وCursor. وينتظر الحذف الذي يطلبه مساعد موافقتك مدة 10 دقائق. [المساعدون](./assistants.md)
- **رسائل webhook** لعدد 14 حدثًا إضافة إلى `webhook.test`، موقّعة بطريقة Standard Webhooks. [رسائل webhook](./webhooks.md)
- **تسجيل الدخول بخطوتين** على الموقع وفي تطبيق Android، مع عشرة رموز استرداد وخيار حفظ المتصفح أو الهاتف سبعة أيام. [تسجيل الدخول بخطوتين](./two-step-sign-in.md)
- لا يوجد اشتراك تقويم: خطط المسارات لا تحمل تاريخًا.
