---
id: api
title: Waylock API للمطوّرين
description: واجهة REST في Waylock — عنوان URL الأساسي، وترويسة Authorization، وغلاف الرد، والأخطاء، والصفحات بالمؤشر، وحدود الطلبات، وكل مورد مع مثال curl.
sidebar_label: مرجع API
sidebar_position: 3
slug: /developers/api
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Waylock API للمطوّرين

<GuideByline path="/guide/developers/api/" />

**يقدّم Waylock واجهة REST بصيغة JSON لأماكنك وخطط مساراتك ومحطاتك وطلبات محطات الرحلة الخاصة بك.** يحمل كل طلب [مفتاح وصول](./access-keys.md) ويذهب إلى عنوان أساسي واحد:

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1
```

يصف [مستند OpenAPI](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json) كل عنوان وكل حقل، وهو مبني من قائمة الحقول نفسها التي يستخدمها API. ولا يحتاج إلى مفتاح، ومنه أيضًا [نسخة Markdown](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.md). تضبط الأمثلة أدناه متغيرين في الطرفية أولًا:

```bash
export WAYLOCK_API="https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1"
export WAYLOCK_KEY="wl_pat_…"   # from Other apps → Access keys
```

## توثيق الطلبات {/* #signing-requests */}

أرسل المفتاح بصيغة bearer token:

```bash
curl "$WAYLOCK_API/routes" -H "Authorization: Bearer $WAYLOCK_KEY"
```

يعمل الطلب باسمك. فهو يرى ما تراه أنت في Waylock، في الأجزاء المحددة للمفتاح، ولا يرى شيئًا يخص غيرك. ويقبل API أيضًا رمز تسجيل الدخول لمساعد ربطته، مع أن المساعدين يدخلون عادةً عبر [MCP](./assistants.md).

المحتوى بصيغة JSON مع `Content-Type: application/json`، وبحجم 64 KB كحد أقصى. والحقل الذي لا يذكره المورد يُرفض، ولا يُتجاهل أبدًا.

## ما الذي يعود إليك {/* #what-comes-back */}

يعود السجل الواحد داخل `data`:

```json
{ "data": { "id": "9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70", "label": "Depot gate B", "source": "manual" } }
```

وتعود القائمة على شكل صفحة مع `meta`:

```json
{ "data": [ { "id": "…" }, { "id": "…" } ], "meta": { "next_cursor": "eyJyIjoi…", "limit": 20 } }
```

يجيب الإنشاء بالرمز `201` مع السجل الجديد. ويجيب الحذف بالرمز `204` بلا محتوى، أو `202` حين يطلبه مساعد (راجع [الحذف](#deleting)).

## الأخطاء {/* #errors */}

لكل الأخطاء الشكل نفسه. `message` جملة يمكنك عرضها على شخص، واذكر `correlation_id` حين تكتب إلينا.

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

| الحالة | `code` | متى |
|---|---|---|
| 400 | `invalid_request` | حقل ناقص أو غير مسموح أو بشكل خاطئ (تذكر `details.issues` كلًا منها)، أو المحتوى ليس JSON، أو سجل مرتبط ليس لك، أو مؤشر انتهت صلاحيته |
| 401 | `invalid_token` | لا مفتاح، أو مفتاح خاطئ أو منتهٍ أو مُزال |
| 403 | `scope_required` | لم يُحدَّد هذا للمفتاح. يذكر `details.scope` المربع المطلوب |
| 404 | `not_found` | لا شيء بهذا المعرّف في حسابك، ومنه معرّف يخص شخصًا آخر أو معرّف بصيغة خاطئة |
| 405 | `method_not_allowed` | العنوان موجود، لكن ليس لهذه الطريقة، مثل `POST` إلى `/households` |
| 409 | `conflict` | رفضت قاعدة من قواعد الرحلة التغيير، مثل محطة جديدة في خطة منتهية. يذكر `message` أي قاعدة |
| 413 | `payload_too_large` | المحتوى أكبر من 64 KB |
| 429 | `rate_limited` | طلبات كثيرة جدًا. انتظر عدد الثواني في `Retry-After` |
| 500 | `internal` | حدث خطأ من جهتنا |

## صفحات النتائج {/* #pages-of-results */}

تعيد القوائم 20 سجلًا ما لم تطلب بين 1 و50 باستخدام `limit`. وحين يوجد المزيد، يحمل `meta.next_cursor` مؤشرًا، فأرسله في `cursor` مع الاستعلام نفسه. وحين تكون قيمته `null`، فقد حصلت على كل السجلات.

```bash
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50&cursor=eyJyIjoi…" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
```

يدوم المؤشر 15 دقيقة ولا يعمل إلا مع الاستعلام الذي أنشأه. وبعدها ابدأ من جديد من دونه. وتذكر كل قائمة أدناه طرق ترتيبها تحت `sort` ومرشحاتها بالشكل `field.eq=value`.

## حدود الطلبات {/* #rate-limits */}

- **120 طلبًا في الدقيقة** لكل مفتاح أو مساعد.
- **طلبات اليوم** لك أنت، على كل المفاتيح والمساعدين معًا: 5,000 في المجانية، و50,000 في Pro، و100,000 في العائلية. ويبدأ اليوم من جديد عند منتصف الليل بتوقيت UTC.

تحمل الردود `RateLimit-Limit` و`RateLimit-Remaining` و`RateLimit-Reset` (عدد الثواني حتى يبدأ من جديد الحد الأضيق من الاثنين). ويضيف الرمز `429` الترويسة `Retry-After`. والطلبات المرفوضة تُحتسب أيضًا، فحلقة إعادة سريعة تُبقيك مرفوضًا.

## الحذف {/* #deleting */}

بمفتاح حُدّد له **حذف**، يزيل `DELETE` السجل فورًا ويجيب بالرمز `204`.

وحين يطلب مساعد حذف شيء، لا يُحذف شيء مباشرة. بل يجيب API بالرمز `202`:

```json
{
  "data": {
    "status": "pending_confirmation",
    "confirm_url": "https://waylock.aoneahsan.com/developers/confirm/2d7c9e14-5a3b-4f86-8e0d-b1c4a7f3e952",
    "expires_at": "2026-11-21T10:22:00.000Z"
  }
}
```

يفتح الشخص الرابط، ويرى ما طلب المساعد حذفه، ثم يختار **حذف** أو **إبقاء**. وبعد 10 دقائق ينتهي الطلب ولا يُحذف شيء. تجد المزيد في [المساعدون](./assistants.md#deletes-wait-for-your-yes).

## المواقع {/* #locations */}

`origin` و`destination` و`place_snapshot` في المحطة و`chosen_place` في طلب الرحلة مواقع بصيغة التطبيق نفسها: مكان من Google، أو دبوس وضعته أنت.

```json
{ "kind": "google_place", "placeId": "ChIJdd4hrwug2EcRmSrV3Vo6llI", "userLabel": "Depot" }
{ "kind": "manual", "lat": 51.5072, "lng": -0.1276, "userLabel": "Back gate" }
```

`userLabel` اختياري. تعود المواقع عبر API لأنها سجلاتك أنت، ولا تنتقل أبدًا في [رسالة webhook](./webhooks.md).

## الأماكن المحفوظة {/* #saved-places */}

التسميات والدبابيس التي حفظتها، الأحدث أولًا. قيمة `kind` دائمًا `custom`، أي مكان حفظته بنفسك. وقيمة `source` هي `manual` للدبوس (أرسل `latitude` و`longitude`) أو `google_place` (أرسل `place_id`).

- **العناوين:** `GET /places` · `POST /places` · `GET`، `PATCH`، `DELETE /places/{id}`
- **الترتيب:** `-created_at` (الافتراضي)، `created_at`
- **الحقول:** `id`، `kind`، `label`، `source`، `place_id`، `latitude`، `longitude`، `created_at`، `updated_at`
- **ما ترسله:** `label` (حتى 120 حرفًا) و`source`، وكلاهما مطلوب، ثم `place_id`، `latitude`، `longitude`

```bash
curl -X POST "$WAYLOCK_API/places" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"label": "Depot gate B", "source": "manual", "latitude": 53.4794, "longitude": -2.2453}'
```

## خطط المسارات {/* #route-plans */}

جولات التوصيل والرحلات والمسارات البسيطة، الأحدث أولًا. قيمة `kind` هي `simple` أو `delivery` أو `trip`، وتحتفظ الخطة بنوعها. ويتحرك `status` في اتجاه واحد: من `draft` إلى `active` (بدأت) إلى `completed` (انتهت)، ومن أي منها إلى `archived`. تبدأ الخطة الجديدة بقيمة `draft` أو `active`. ولا تتغيّر نقطتا البداية والنهاية إلا والخطة مسودة. ويحمل `settings` إعدادات الخطة كما حفظها التطبيق، فاقرأ خطة أنشأتها في التطبيق قبل أن تكتب واحدة. ويحصي `optimisation_version` عدد مرات تحسين الترتيب.

- **العناوين:** `GET /routes` · `POST /routes` · `GET`، `PATCH`، `DELETE /routes/{id}`
- **المرشح:** `status.eq`
- **الترتيب:** `-created_at` (الافتراضي)، `created_at`
- **الحقول:** `id`، `kind`، `status`، `origin`، `destination`، `settings`، `optimisation_version`، `created_at`، `updated_at`
- **ما ترسله:** `kind` و`origin`، وكلاهما مطلوب، ثم `status`، `destination` (اتركه حين تنتهي الجولة عند آخر محطة)، `settings`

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

حُذف `settings` من المثال أعلاه. وتحمله كل خطة بصيغة التطبيق نفسها.

لإنهاء جولة:

```bash
curl -X PATCH "$WAYLOCK_API/routes/6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

## المحطات {/* #stops */}

المحطات في خططك. `seq` رقم المحطة في خطتها، يبدأ من 0 ويضعه Waylock. تُضاف المحطة الجديدة إلى نهاية خطة مسودة أو بدأت، بقيمة `pending`، وتتسع الخطة لعدد 100 محطة كحد أقصى. ويحمل `constraints` المواضع المثبّتة والنوافذ الزمنية كما حفظها التطبيق. تُسجَّل النتيجة مرة واحدة، من `pending` إلى `delivered` أو `failed` أو `skipped`، ويسجّل `completed_at` وقتها. والمحطة التي لها نتيجة نهائية: لا تتغيّر ولا تُنقل ولا تُحذف. وتبقى المحطة في خطتها، ولنقلها احذفها وأضفها إلى الخطة الأخرى. وحذف محطة معلّقة يسد الفراغ في الأرقام.

- **العناوين:** `GET /stops` · `POST /stops` · `GET`، `PATCH`، `DELETE /stops/{id}`
- **المرشح:** `plan_id.eq`
- **الترتيب:** `seq`، `-seq`، `created_at`، `-created_at`
- **الحقول:** `id`، `plan_id`، `seq`، `place_snapshot`، `constraints`، `status`، `completed_at`، `created_at`، `updated_at`
- **ما ترسله:** `plan_id` و`place_snapshot`، وكلاهما مطلوب، ثم `constraints`، و`status` لتسجيل النتيجة

لإضافة توصيلة إلى نهاية جولة:

```bash
curl -X POST "$WAYLOCK_API/stops" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24", "place_snapshot": {"kind": "manual", "lat": 53.4668, "lng": -2.3197, "userLabel": "Unit 4, Trafford Park"}}'
```

لتسجيل توصيلها:

```bash
curl -X PATCH "$WAYLOCK_API/stops/c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "delivered"}'
```

## طلبات محطات الرحلة {/* #trip-stop-requests */}

محطات طلبتها على طول رحلة، مثل وقود بعد 50 إلى 60 km، الأقدم أولًا. يذكر `anchor` من أين يُقاس النطاق: `origin`، أي بداية الرحلة، أو `previous_stop`. و`chosen_place` هو المكان الذي اختير للطلب، بعد اختياره.

- **العناوين:** `GET /trip_requests` · `POST /trip_requests` · `GET`، `PATCH`، `DELETE /trip_requests/{id}`
- **المرشح:** `plan_id.eq`
- **الترتيب:** `created_at` (الافتراضي)، `-created_at`
- **الحقول:** `id`، `plan_id`، `seq`، `query`، `range_start_meters`، `range_end_meters`، `anchor`، `chosen_place`، `created_at`، `updated_at`
- **ما ترسله:** `plan_id`، `seq` (من 0 إلى 99)، `query` (حتى 120 حرفًا)، `range_start_meters`، `range_end_meters` و`anchor`، وكلها مطلوبة، ثم `chosen_place`

```bash
curl -X POST "$WAYLOCK_API/trip_requests" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "b85d2c6f-1e4a-4b37-9c08-7f3e2a1d6b59", "seq": 0, "query": "fuel", "range_start_meters": 50000, "range_end_meters": 60000, "anchor": "origin"}'
```

## العائلة، للقراءة فقط {/* #family-read-only */}

تشمل مجموعة العائلة أشخاصًا آخرين، لذلك فهي للقراءة فقط من خارج Waylock، مهما قال المفتاح: يجيب `POST` أو `PATCH` أو `DELETE` بالرمز `405`. ويحتاج العنوانان إلى مربع **العائلة** (`family:read`).

| العنوان | ما فيه |
|---|---|
| `GET /households`، `GET /households/{id}` | اسم مجموعة عائلتك `name`، وحد مقاعدها `seat_limit`، ودورك فيها `role`: `owner` أو `member`. ولا يذكر أبدًا من غيرك فيها |
| `GET /household_memberships`، `GET /household_memberships/{id}` | مكانك أنت في مجموعة العائلة: `household_id`، `role`، `accepted_at` |

```bash
curl "$WAYLOCK_API/households" -H "Authorization: Bearer $WAYLOCK_KEY"
```

## الباقة والاستخدام، للقراءة فقط {/* #plan-and-usage-read-only */}

يحتاج العنوانان إلى مربع **الباقة والاستخدام** (`usage:read`)، ويجيبان بالرمز `405` على أي شيء غير `GET`.

| العنوان | ما فيه |
|---|---|
| `GET /plan`، `GET /plan/{id}` | باقتك: `plan_code` ‏(`free` أو `pro` أو `family` أو رمز آخر)، و`plan_name`، و`source` ‏(`play` أو `polar` أو `admin` أو `referral`)، ومستوى AI لديك `ai_level` ‏(`spark` أو `pulse` أو `surge`)، و`starts_at`، و`ends_at` |
| `GET /usage`، `GET /usage/{id}` | أعدادك: اليوم أو الشهر بتوقيت UTC في `period`، وما تم عدّه في `kind` (مثل `route_requests` أو `ai_calls`)، والعدد حتى الآن في `count` |
| `GET /token` | ما هو المفتاح في هذا الطلب وأي صلاحيات يحمل. لا يحتاج إلى مربع ([مثال](./access-keys.md#checking-what-a-key-can-do)) |

```bash
curl "$WAYLOCK_API/usage" -H "Authorization: Bearer $WAYLOCK_KEY"
```

لا تظهر هنا أبدًا المدفوعات أو رموز الشراء أو تفاصيل الاشتراك في Polar.
