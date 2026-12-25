---
id: api
title: Waylock API
description: Waylock کی REST API — بنیادی پتہ، Authorization ہیڈر، جواب کی شکل، خرابیاں، کرسر والے صفحے، درخواستوں کی حدیں، اور ہر وسیلہ curl کی مثال کے ساتھ۔
sidebar_label: API
sidebar_position: 3
slug: /developers/api
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Waylock API

<GuideByline path="/guide/developers/api/" />

**Waylock API ایک JSON REST API ہے جو آپ کی اپنی جگہوں، راستوں کے منصوبوں، اسٹاپس اور سفر کے اسٹاپ کی درخواستوں پر کام کرتی ہے۔** ہر درخواست کے ساتھ ایک [رسائی کی کلید](./access-keys.md) ہوتی ہے اور وہ ایک ہی بنیادی پتے پر جاتی ہے:

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1
```

[OpenAPI دستاویز](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json) ہر پتہ اور فیلڈ بتاتی ہے، اور فیلڈز کی اسی فہرست سے بنتی ہے جو API استعمال کرتی ہے۔ اس کے لیے کلید نہیں چاہیے، اور اس کی [Markdown کاپی](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.md) بھی ہے۔ نیچے کی مثالیں پہلے شیل کے دو ویری ایبل رکھتی ہیں:

```bash
export WAYLOCK_API="https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1"
export WAYLOCK_KEY="wl_pat_…"   # from Other apps → Access keys
```

## درخواست کے ساتھ کلید بھیجنا {/* #signing-requests */}

کلید کو bearer ٹوکن کے طور پر بھیجیں:

```bash
curl "$WAYLOCK_API/routes" -H "Authorization: Bearer $WAYLOCK_KEY"
```

درخواست آپ کی طرف سے کام کرتی ہے۔ اسے وہی سطریں نظر آتی ہیں جو Waylock میں آپ کو آتی ہیں، ان حصوں میں جن پر کلید کا نشان ہے، اور کسی اور کی کوئی چیز نہیں۔ API آپ کے جوڑے ہوئے اسسٹنٹ کا سائن اِن ٹوکن بھی قبول کرتی ہے، اگرچہ اسسٹنٹ عموماً [MCP](./assistants.md) سے آتے ہیں۔

باڈی JSON ہوتی ہے، `Content-Type: application/json` کے ساتھ، زیادہ سے زیادہ 64 KB۔ جو فیلڈ اس وسیلے کی فہرست میں نہ ہو وہ رد ہوتی ہے، کبھی نظر انداز نہیں ہوتی۔

## جواب میں کیا آتا ہے {/* #what-comes-back */}

ایک ریکارڈ `data` کے اندر آتا ہے:

```json
{ "data": { "id": "9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70", "label": "Depot gate B", "source": "manual" } }
```

فہرست ایک صفحے کی صورت میں آتی ہے، `meta` کے ساتھ:

```json
{ "data": [ { "id": "…" }, { "id": "…" } ], "meta": { "next_cursor": "eyJyIjoi…", "limit": 20 } }
```

بنانے پر نئے ریکارڈ کے ساتھ `201` آتا ہے۔ حذف کرنے پر بغیر باڈی کے `204` آتا ہے، یا `202` جب کسی اسسٹنٹ نے کہا ہو (دیکھیں [حذف کرنا](#deleting))۔

## خرابیاں {/* #errors */}

ہر خرابی کی شکل ایک جیسی ہے۔ `message` ایک جملہ ہے جو کسی شخص کو دکھایا جا سکتا ہے۔ ہمیں لکھتے وقت `correlation_id` ساتھ لکھیں۔

```json
{
  "error": {
    "code": "scope_required",
    "message": "This credential needs the stops:write permission.",
    "details": { "scope": "stops:write" },
    "correlation_id": "req_3f9a1c07d2e84b65"
  }
}
```

| اسٹیٹس | `code` | کب |
|---|---|---|
| 400 | `invalid_request` | کوئی فیلڈ نہیں ہے، اس کی اجازت نہیں یا اس کی شکل غلط ہے (`details.issues` میں ہر ایک لکھی ہوتی ہے)، باڈی JSON نہیں، جڑا ہوا ریکارڈ آپ کا نہیں، یا کرسر کی مدت ختم ہو گئی |
| 401 | `invalid_token` | کلید نہیں ہے، یا غلط، ختم شدہ یا ہٹائی ہوئی ہے |
| 403 | `scope_required` | کلید پر اس کام کا نشان نہیں۔ `details.scope` بتاتا ہے کہ کون سا نشان چاہیے |
| 404 | `not_found` | آپ کے اکاؤنٹ میں اس ID کی کوئی چیز نہیں، کسی اور کی ID یا غلط لکھی ہوئی ID پر بھی یہی آتا ہے |
| 405 | `method_not_allowed` | پتہ موجود ہے، مگر اس طریقے کے لیے نہیں، جیسے `/households` پر `POST` |
| 409 | `conflict` | سفر کے کسی اصول نے تبدیلی رد کر دی، جیسے مکمل منصوبے میں نیا اسٹاپ۔ کون سا اصول، یہ `message` میں ہے |
| 413 | `payload_too_large` | باڈی 64 KB سے زیادہ ہے |
| 429 | `rate_limited` | بہت زیادہ درخواستیں۔ `Retry-After` جتنے سیکنڈ انتظار کریں |
| 500 | `internal` | ہماری طرف کچھ خراب ہوا |

## نتیجوں کے صفحے {/* #pages-of-results */}

فہرست میں 20 ریکارڈ آتے ہیں، سوائے اس کے کہ آپ `limit` سے 1 سے 50 کے بیچ کوئی تعداد مانگیں۔ مزید ہوں تو `meta.next_cursor` میں کرسر ہوتا ہے۔ اسے اسی کوئری کے ساتھ `cursor` میں واپس بھیجیں۔ جب یہ `null` ہو تو سب آ چکے ہیں۔

```bash
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50&cursor=eyJyIjoi…" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
```

کرسر 15 منٹ چلتا ہے اور صرف اسی کوئری کے لیے جس نے اسے بنایا۔ اس کے بعد کرسر کے بغیر دوبارہ شروع کریں۔ ہر فہرست کی ترتیبیں نیچے `sort` میں لکھی ہیں اور اس کے فلٹر `field.eq=value` کی شکل میں۔

## درخواستوں کی حدیں {/* #rate-limits */}

- ہر کلید یا اسسٹنٹ کے لیے **ایک منٹ میں 120 درخواستیں**۔
- آپ کے لیے **روزانہ کی درخواستیں**، سب کلیدیں اور اسسٹنٹ ملا کر: مفت میں 5,000، Pro میں 50,000، فیملی میں 100,000۔ دن UTC کی آدھی رات کو نئے سرے سے شروع ہوتا ہے۔

جواب میں `RateLimit-Limit`، `RateLimit-Remaining` اور `RateLimit-Reset` ہوتے ہیں (آخری والا بتاتا ہے کہ دونوں میں سے تنگ حد کتنے سیکنڈ بعد نئے سرے سے شروع ہوگی)۔ `429` کے ساتھ `Retry-After` بھی آتا ہے۔ رد ہونے والی درخواستیں بھی گنی جاتی ہیں، اس لیے فوراً فوراً دوبارہ کوشش کرتے رہنے سے درخواستیں رد ہی ہوتی رہتی ہیں۔

## حذف کرنا {/* #deleting */}

کلید پر **حذف کرنا** کا نشان ہو تو `DELETE` ریکارڈ کو فوراً ہٹا دیتا ہے اور جواب `204` آتا ہے۔

اسسٹنٹ کچھ حذف کرنے کو کہے تو فوراً کچھ نہیں جاتا۔ API کا جواب `202` ہوتا ہے:

```json
{
  "data": {
    "status": "pending_confirmation",
    "confirm_url": "https://waylock.aoneahsan.com/developers/confirm/2d7c9e14-5a3b-4f86-8e0d-b1c4a7f3e952",
    "expires_at": "2026-11-21T10:22:00.000Z"
  }
}
```

وہ شخص لنک کھولتا ہے، دیکھتا ہے کہ کیا حذف کرنے کو کہا گیا، اور **حذف کر دیں** یا **رہنے دیں** چنتا ہے۔ 10 منٹ بعد درخواست ختم ہو جاتی ہے اور کچھ حذف نہیں ہوتا۔ مزید [اسسٹنٹس](./assistants.md#deletes-wait-for-your-yes) میں۔

## مقامات {/* #locations */}

`origin`، `destination`، اسٹاپ کا `place_snapshot` اور سفر کی درخواست کی `chosen_place` ایپ کی اپنی شکل میں مقامات ہیں: Google کی کوئی جگہ، یا آپ کا لگایا ہوا پن۔

```json
{ "kind": "google_place", "placeId": "ChIJdd4hrwug2EcRmSrV3Vo6llI", "userLabel": "Depot" }
{ "kind": "manual", "lat": 51.5072, "lng": -0.1276, "userLabel": "Back gate" }
```

`userLabel` اختیاری ہے۔ مقامات API سے واپس آتے ہیں کیونکہ یہ آپ کے اپنے ریکارڈ ہیں۔ [ویب ہُک](./webhooks.md) میں یہ کبھی نہیں جاتے۔

## محفوظ جگہیں {/* #saved-places */}

آپ کے محفوظ کیے ہوئے نام اور پن، نئے سب سے پہلے۔ `kind` ہمیشہ `custom` ہوتی ہے، یعنی وہ جگہ جو آپ نے خود محفوظ کی۔ `source` پن کے لیے `manual` ہے (`latitude` اور `longitude` بھیجیں) یا `google_place` (`place_id` بھیجیں)۔

- **پتے:** `GET /places` · `POST /places` · `GET`, `PATCH`, `DELETE /places/{id}`
- **ترتیب:** `-created_at` (اگر کچھ نہ لکھیں)، `created_at`
- **فیلڈز:** `id`, `kind`, `label`, `source`, `place_id`, `latitude`, `longitude`, `created_at`, `updated_at`
- **آپ بھیجیں:** `label` (زیادہ سے زیادہ 120 حروف) اور `source`، دونوں ضروری؛ `place_id`, `latitude`, `longitude`

```bash
curl -X POST "$WAYLOCK_API/places" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"label": "Depot gate B", "source": "manual", "latitude": 53.4794, "longitude": -2.2453}'
```

## راستوں کے منصوبے {/* #route-plans */}

ڈیلیوری کے چکر، سفر اور سادہ راستے، نئے سب سے پہلے۔ `kind` کی قیمت `simple`، `delivery` یا `trip` ہوتی ہے، اور منصوبے کی قسم نہیں بدلتی۔ `status` ایک ہی سمت میں چلتا ہے: `draft` سے `active` (شروع)، پھر `completed` (مکمل)، اور ان میں سے کسی سے بھی `archived`۔ نیا منصوبہ `draft` یا `active` سے شروع ہوتا ہے۔ آغاز اور اختتام کی جگہ صرف تب تک بدلتی ہے جب تک منصوبہ مسودہ ہو۔ `settings` میں منصوبے کی سیٹنگز ویسی ہی ہوتی ہیں جیسی ایپ نے محفوظ کیں۔ خود لکھنے سے پہلے ایپ میں بنایا ہوا کوئی منصوبہ پڑھ لیں۔ `optimisation_version` گنتا ہے کہ بہترین ترتیب کتنی بار نکالی گئی۔

- **پتے:** `GET /routes` · `POST /routes` · `GET`, `PATCH`, `DELETE /routes/{id}`
- **فلٹر:** `status.eq`
- **ترتیب:** `-created_at` (اگر کچھ نہ لکھیں)، `created_at`
- **فیلڈز:** `id`, `kind`, `status`, `origin`, `destination`, `settings`, `optimisation_version`, `created_at`, `updated_at`
- **آپ بھیجیں:** `kind` اور `origin`، دونوں ضروری؛ `status`، `destination` (چکر آخری اسٹاپ پر ختم ہوتا ہو تو اسے نہ بھیجیں)، `settings`

```bash
curl "$WAYLOCK_API/routes?status.eq=active" -H "Authorization: Bearer $WAYLOCK_KEY"
```

```json
{
  "data": [
    {
      "id": "6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24",
      "kind": "delivery",
      "status": "active",
      "origin": { "kind": "manual", "lat": 53.4794, "lng": -2.2453, "userLabel": "Depot" },
      "destination": null,
      "optimisation_version": 2,
      "created_at": "2026-11-21T06:40:12.000Z",
      "updated_at": "2026-11-21T07:05:48.000Z"
    }
  ],
  "meta": { "next_cursor": null, "limit": 20 }
}
```

اوپر `settings` نہیں دکھائی گئی۔ ہر منصوبے میں یہ ایپ کی اپنی شکل میں ہوتی ہے۔

چکر مکمل کریں:

```bash
curl -X PATCH "$WAYLOCK_API/routes/6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

## اسٹاپس {/* #stops */}

آپ کے منصوبوں کے اسٹاپ۔ `seq` منصوبے میں اسٹاپ کا نمبر ہے، 0 سے شروع، جو Waylock لگاتا ہے۔ نیا اسٹاپ مسودے یا شروع ہو چکے منصوبے کے آخر میں `pending` کے طور پر جاتا ہے۔ ایک منصوبے میں زیادہ سے زیادہ 100 آتے ہیں۔ `constraints` میں پکی جگہیں اور وقت کی مدتیں ہوتی ہیں، جیسی ایپ نے محفوظ کیں۔ نتیجہ ایک ہی بار لکھا جاتا ہے، `pending` سے `delivered`، `failed` یا `skipped`، اور کب لکھا گیا یہ `completed_at` میں ہوتا ہے۔ نتیجے والا اسٹاپ آخری ہے: نہ بدلتا ہے، نہ ہلتا ہے، نہ حذف ہوتا ہے۔ اسٹاپ اپنے ہی منصوبے میں رہتا ہے۔ دوسرے میں لے جانا ہو تو اسے حذف کریں اور وہاں شامل کریں۔ باقی اسٹاپ حذف کرنے سے نمبروں کا خلا بند ہو جاتا ہے۔

- **پتے:** `GET /stops` · `POST /stops` · `GET`, `PATCH`, `DELETE /stops/{id}`
- **فلٹر:** `plan_id.eq`
- **ترتیب:** `seq`, `-seq`, `created_at`, `-created_at`
- **فیلڈز:** `id`, `plan_id`, `seq`, `place_snapshot`, `constraints`, `status`, `completed_at`, `created_at`, `updated_at`
- **آپ بھیجیں:** `plan_id` اور `place_snapshot`، دونوں ضروری؛ `constraints`؛ نتیجہ لکھنے کے لیے `status`

چکر کے آخر میں ڈیلیوری شامل کریں:

```bash
curl -X POST "$WAYLOCK_API/stops" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24", "place_snapshot": {"kind": "manual", "lat": 53.4668, "lng": -2.3197, "userLabel": "Unit 4, Trafford Park"}}'
```

اسے ڈیلیور لکھیں:

```bash
curl -X PATCH "$WAYLOCK_API/stops/c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "delivered"}'
```

## سفر کے اسٹاپ کی درخواستیں {/* #trip-stop-requests */}

سفر میں مانگے گئے اسٹاپ، جیسے 50 اور 60 km کے بیچ پیٹرول، پرانے سب سے پہلے۔ `anchor` بتاتا ہے کہ حد کہاں سے ناپی جاتی ہے: `origin`، یعنی سفر کا آغاز، یا `previous_stop`۔ `chosen_place` وہ جگہ ہے جو درخواست کے لیے چنی گئی، جب چن لی جائے۔

- **پتے:** `GET /trip_requests` · `POST /trip_requests` · `GET`, `PATCH`, `DELETE /trip_requests/{id}`
- **فلٹر:** `plan_id.eq`
- **ترتیب:** `created_at` (اگر کچھ نہ لکھیں)، `-created_at`
- **فیلڈز:** `id`, `plan_id`, `seq`, `query`, `range_start_meters`, `range_end_meters`, `anchor`, `chosen_place`, `created_at`, `updated_at`
- **آپ بھیجیں:** `plan_id`، `seq` (0 سے 99)، `query` (زیادہ سے زیادہ 120 حروف)، `range_start_meters`، `range_end_meters` اور `anchor`، سب ضروری؛ `chosen_place`

```bash
curl -X POST "$WAYLOCK_API/trip_requests" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "b85d2c6f-1e4a-4b37-9c08-7f3e2a1d6b59", "seq": 0, "query": "fuel", "range_start_meters": 50000, "range_end_meters": 60000, "anchor": "origin"}'
```

## فیملی، صرف پڑھنا {/* #family-read-only */}

گھرانے میں دوسرے لوگ بھی ہوتے ہیں، اس لیے کلید میں کچھ بھی لکھا ہو، Waylock کے باہر سے اسے صرف پڑھا جا سکتا ہے: `POST`، `PATCH` یا `DELETE` پر `405` آتا ہے۔ دونوں کے لیے **فیملی** کا نشان چاہیے (`family:read`)۔

| پتہ | اس میں کیا ہے |
|---|---|
| `GET /households`, `GET /households/{id}` | آپ کے گھرانے کا `name`، اس کی `seat_limit`، اور اس میں آپ کا `role`: `owner` یا `member`۔ اور کون شامل ہے، یہ کبھی نہیں |
| `GET /household_memberships`, `GET /household_memberships/{id}` | گھرانے میں آپ کی اپنی جگہ: `household_id`، `role`، `accepted_at` |

```bash
curl "$WAYLOCK_API/households" -H "Authorization: Bearer $WAYLOCK_KEY"
```

## پلان اور استعمال، صرف پڑھنا {/* #plan-and-usage-read-only */}

دونوں کے لیے **پلان اور استعمال** کا نشان چاہیے (`usage:read`)، اور دونوں `GET` کے سوا ہر چیز پر `405` دیتے ہیں۔

| پتہ | اس میں کیا ہے |
|---|---|
| `GET /plan`, `GET /plan/{id}` | آپ کا پلان: `plan_code` (`free`، `pro`، `family` یا کوئی اور کوڈ)، `plan_name`، `source` (`play`، `polar`، `admin` یا `referral`)، آپ کا `ai_level` (`spark`، `pulse` یا `surge`)، `starts_at`، `ends_at` |
| `GET /usage`, `GET /usage/{id}` | آپ کی گنتی: `period` میں UTC کا دن یا مہینہ، `kind` میں کیا گنا گیا (جیسے `route_requests` یا `ai_calls`)، اور `count` میں اب تک کی تعداد |
| `GET /token` | اس درخواست کی کلید کیا ہے اور اس کے پاس کون سے اسکوپ ہیں۔ کسی نشان کی ضرورت نہیں ([مثال](./access-keys.md#checking-what-a-key-can-do)) |

```bash
curl "$WAYLOCK_API/usage" -H "Authorization: Bearer $WAYLOCK_KEY"
```

ادائیگیاں، خریداری کے ٹوکن اور Polar کی سبسکرپشن کی تفصیل یہاں کبھی نہیں ہوتی۔
