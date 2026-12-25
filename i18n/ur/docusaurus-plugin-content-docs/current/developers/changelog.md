---
id: changelog
title: Waylock ڈویلپرز کے لیے تبدیلیوں کی فہرست
description: "Waylock کی API، اسسٹنٹس کے MCP پتے، دستخط شدہ ویب ہُکس اور دو مرحلہ سائن اِن کی تاریخ وار تبدیلیاں، نئی سب سے پہلے، تاکہ پتہ چلے کیا کب بدلا۔"
sidebar_label: تبدیلیوں کی فہرست
sidebar_position: 7
slug: /developers/changelog
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# ڈویلپرز کے لیے تبدیلیوں کی فہرست

<GuideByline path="/guide/developers/changelog/" />

باہر کی ایپس Waylock میں کہاں تک پہنچ سکتی ہیں، اس میں تبدیلیاں، نئی سب سے پہلے۔ [OpenAPI دستاویز](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json) ہمیشہ وہی API بتاتی ہے جو ابھی چل رہی ہے۔

## 21 نومبر 2026 {/* #21-november-2026 */}

پہلا ورژن، `v1`، کھل گیا۔

- **API** کا پتہ `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1` ہے: محفوظ جگہیں، راستوں کے منصوبے، اسٹاپس اور سفر کے اسٹاپ کی درخواستیں پڑھنے، بدلنے اور حذف کرنے کے لیے، اور فیملی، اور پلان اور استعمال، پڑھنے کے لیے۔ [API](./api.md)
- **رسائی کی کلیدیں** (`wl_pat_…`)، ہر حصے کے لیے پڑھنے، بدلنے اور حذف کرنے کے نشانوں کے ساتھ۔ جو کلید کچھ بدل سکتی ہو، اس کی آخری تاریخ ہمیشہ ہوتی ہے۔ [رسائی کی کلیدیں](./access-keys.md)
- **MCP** کا پتہ `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp` ہے، Claude،‏ ChatGPT،‏ Claude Code اور Cursor کے لیے۔ اسسٹنٹ کے حذف کرنے کی درخواست 10 منٹ تک آپ کی ہاں کا انتظار کرتی ہے۔ [اسسٹنٹس](./assistants.md)
- **ویب ہُکس**، 14 ایونٹ اور ساتھ میں `webhook.test`، جن پر Standard Webhooks کے طریقے سے دستخط ہوتے ہیں۔ [ویب ہُکس](./webhooks.md)
- **دو مرحلہ سائن اِن** ویب سائٹ اور Android ایپ پر، دس ریکوری کوڈ کے ساتھ، اور آپ چاہیں تو براؤزر یا فون سات دن یاد رکھا جاتا ہے۔ [دو مرحلہ سائن اِن](./two-step-sign-in.md)
- کوئی کیلنڈر فیڈ نہیں: راستے کے منصوبوں میں تاریخ نہیں ہوتی۔
