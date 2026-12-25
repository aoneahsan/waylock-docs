---
id: webhooks
title: رسائل webhook في Waylock
description: "كل حدث يمكن لـWaylock إرساله، مع أمثلة على المحتوى، وكيف تتحقق من توقيع Standard Webhooks، وجدول إعادة المحاولة، وكيف توقف عنوانًا أو تزيله."
sidebar_label: رسائل webhook
sidebar_position: 5
slug: /developers/webhooks
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# رسائل webhook

<GuideByline path="/guide/developers/webhooks/" />

**يرسل Waylock رسالة موقّعة إلى عنوانك حين يحدث شيء، كتسجيل توصيل محطة.** يتحقق نظامك من التوقيع، ثم يجلب ما يحتاج إليه [بمفتاح وصول](./access-keys.md). وتضيف العناوين في [تطبيقات أخرى](https://waylock.aoneahsan.com/account/apps)، تحت **رسائل webhook**.

## إضافة عنوان {/* #adding-an-address */}

1. اختر **إضافة عنوان**.
2. أدخل عنوانًا كاملًا يبدأ بـ `https://` على المنفذ 443 أو 8443، بلا اسم مستخدم أو كلمة مرور فيه، مثل `https://hooks.your-depot.co.uk/waylock`.
3. أضف ملاحظة إن أردت، وتحت **الإرسال عند** اختر حدثًا واحدًا على الأقل.
4. اترك **تضمين ما كُتب** متوقفًا ما لم يحتج نظامك إلى القيم القليلة التي يضيفها (راجع [أدناه](#include-what-was-written)).
5. انسخ سر التوقيع. يبدأ بـ `whsec_`، وهو كالمفتاح لا يظهر مرة أخرى إلا خلال عشر دقائق من تسجيل الدخول.

لا يرسل Waylock إلا إلى عناوين عامة. ويُرفض أي عنوان داخل شبكة خاصة أو على نطاقات Waylock نفسه أو على Supabase.

## شكل الرسالة {/* #what-a-message-looks-like */}

كل رسالة طلب `POST` بمحتوى JSON:

```http
POST /waylock HTTP/1.1
Host: hooks.your-depot.co.uk
Content-Type: application/json
User-Agent: Waylock-Webhooks/1.0
webhook-id: msg_5f0c9e2a7d4b4c1e9a3f6b8d2e1c0a97
webhook-timestamp: 1795262340
webhook-signature: v1,8tC2E4IKZaHvrmiNT9dVPWEs66ahjoxXaNmcQiUv9nk=

{"type":"stop.delivered","timestamp":"2026-11-21T11:59:00.412Z","data":{"id":"0b9d4f6e-3c2a-4e71-8f5d-9a1b2c3d4e5f","kind":"stop","occurred_at":"2026-11-21T11:59:00.412Z"}}
```

يحمل `data` معرّف السجل `id` ونوعه `kind` ووقت الحدث `occurred_at`. ولا شيء غير ذلك، ما لم تحدد **تضمين ما كُتب**. ولا تنتقل الإحداثيات أبدًا في رسالة، بهذا المربع أو من دونه.

يبقى `webhook-id` كما هو في كل إعادة محاولة وحين تختار **إعادة الإرسال**، ليتمكن نظامك من تجاهل نسخة لديه بالفعل.

## الأحداث {/* #events */}

| الحدث | يُرسل حين | `data.kind` | `data.id` هو |
|---|---|---|---|
| `place.saved` | يُحفظ مكان | `place` | المكان |
| `place.updated` | يتغيّر مكان محفوظ | `place` | المكان |
| `place.removed` | يُحذف مكان محفوظ | `place` | المكان |
| `route.planned` | تُنشأ خطة مسار | `route` | الخطة |
| `route.started` | تبدأ خطة (يصبح `status` بقيمة `active`) | `route` | الخطة |
| `route.updated` | يتغيّر أي شيء آخر في خطة، ومنه أرشفتها | `route` | الخطة |
| `route.finished` | تنتهي خطة (يصبح `status` بقيمة `completed`) | `route` | الخطة |
| `route.deleted` | تُحذف خطة | `route` | الخطة |
| `stop.delivered` | يُسجَّل توصيل محطة معلّقة | `stop` | المحطة |
| `stop.failed` | يُسجَّل تعذّر التوصيل في محطة معلّقة | `stop` | المحطة |
| `stop.skipped` | تُتخطى محطة معلّقة | `stop` | المحطة |
| `household.member_joined` | ينضم أحد إلى مجموعة عائلتك، أو تنضم أنت إلى مجموعة | `household` | مجموعة العائلة |
| `household.member_left` | يغادر أحد مجموعة عائلتك، أو تغادر أنت مجموعة | `household` | مجموعة العائلة |
| `plan.changed` | تتغيّر باقتك | `plan` | سجل الباقة |
| `webhook.test` | تختار **إرسال اختبار** | | |

تنطلق الأحداث للتغييرات من أي مكان: في التطبيق، أو على الموقع، أو بمفتاح، أو بمساعد. ويذهب حدث العائلة إلى مالك المجموعة وإلى الشخص المعني به، ولا يذكر أبدًا من انضم أو غادر.

رسالة موجزة، كما يرسلها كل حدث افتراضيًا:

```json
{"type":"route.started","timestamp":"2026-11-21T06:52:17.204Z","data":{"id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","kind":"route","occurred_at":"2026-11-21T06:52:17.204Z"}}
```

```json
{"type":"household.member_joined","timestamp":"2026-11-21T18:03:41.930Z","data":{"id":"e71a4c9b-0d2f-4b86-a3e5-9c1d7f2b6a04","kind":"household","occurred_at":"2026-11-21T18:03:41.930Z"}}
```

```json
{"type":"plan.changed","timestamp":"2026-11-21T09:15:02.118Z","data":{"id":"3b8e1f5a-6c2d-4a97-b0e4-d5f9a2c7e183","kind":"plan","occurred_at":"2026-11-21T09:15:02.118Z"}}
```

رسالة الاختبار:

```json
{"type":"webhook.test","timestamp":"2026-11-21T10:30:00.000Z","data":{"message":"Test event"}}
```

### تضمين ما كُتب {/* #include-what-was-written */}

حين يكون المربع محددًا لعنوان، تضيف رسائله قيمًا قليلة:

| الجزء | ما يُضاف |
|---|---|
| الأماكن | `label` |
| خطط المسارات | `route_kind` ‏(`simple` أو `delivery` أو `trip`) و`status` |
| المحطات | `plan_id` و`seq` و`status` |
| مجموعات العائلة والباقة | لا شيء |

```json
{"type":"stop.failed","timestamp":"2026-11-21T12:41:09.655Z","data":{"id":"c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37","kind":"stop","occurred_at":"2026-11-21T12:41:09.655Z","plan_id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","seq":4,"status":"failed"}}
```

```json
{"type":"place.saved","timestamp":"2026-11-21T08:02:33.071Z","data":{"id":"9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70","kind":"place","occurred_at":"2026-11-21T08:02:33.071Z","label":"Depot gate B"}}
```

ولا تُضاف أبدًا الإحداثيات أو معرّفات أماكن Google أو نقطتا البداية والنهاية أو المواضع المثبّتة للمحطة أو ملاحظات الطرود أو الصور أو بريد إلكتروني أو اسم شخص آخر. ولأي شيء أكثر من ذلك، اجلب السجل بمفتاح.

## التحقق من التوقيع {/* #checking-the-signature */}

يوقّع Waylock كل رسالة بطريقة <NewTabLink href="https://www.standardwebhooks.com/" rel="noopener noreferrer nofollow">Standard Webhooks</NewTabLink>. النص الموقّع هو `webhook-id` ثم نقطة ثم `webhook-timestamp` ثم نقطة ثم المحتوى الخام كما وصل تمامًا. والتوقيع هو HMAC-SHA256 لهذا النص، ومفتاحه الجزء الذي يلي `whsec_` من سرّك بعد فك ترميز base64، ثم يُرمَّز الناتج بـ base64 وتسبقه `v1,`. وقد يحمل `webhook-signature` أكثر من توقيع تفصل بينها مسافات أثناء استبدال السر، فاقبل الرسالة إن طابق أي واحد منها.

تحقق من المحتوى الخام، لا من JSON حلّلته ثم كتبته من جديد، وارفض أي طابع زمني يبعد عن الآن أكثر من خمس دقائق.

### Node {/* #node */}

```js
import {createHmac, timingSafeEqual} from 'node:crypto';

/** True when a Waylock delivery is genuine and recent. `rawBody` is the exact text received. */
export function verifyWaylock(rawBody, headers, secret, now = Math.floor(Date.now() / 1000)) {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  const signatures = headers['webhook-signature'];
  if (!id || !timestamp || !signatures) return false;
  if (Math.abs(now - Number(timestamp)) > 300) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${rawBody}`).digest();
  return signatures.split(' ').some(part => {
    const [version, value] = part.split(',');
    if (version !== 'v1' || !value) return false;
    const given = Buffer.from(value, 'base64');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
```

### Python {/* #python */}

```python
import base64, hashlib, hmac, time

def verify_waylock(raw_body: bytes, headers, secret: str, now=None) -> bool:
    """True when a Waylock delivery is genuine and recent. raw_body is the exact bytes received."""
    msg_id = headers.get("webhook-id")
    timestamp = headers.get("webhook-timestamp")
    signatures = headers.get("webhook-signature")
    if not msg_id or not timestamp or not signatures:
        return False
    now = int(time.time()) if now is None else now
    if abs(now - int(timestamp)) > 300:
        return False
    key = base64.b64decode(secret.removeprefix("whsec_"))
    signed = f"{msg_id}.{timestamp}.".encode() + raw_body
    expected = base64.b64encode(hmac.new(key, signed, hashlib.sha256).digest()).decode()
    for part in signatures.split(" "):
        version, _, value = part.partition(",")
        if version == "v1" and hmac.compare_digest(value, expected):
            return True
    return False
```

### رسالة تختبر بها {/* #a-message-to-test-against */}

تعيد الدالتان أعلاه القيمة true مع [الرسالة المعروضة سابقًا](#what-a-message-looks-like)، حين تكون `now` بقيمة `1795262340`، ومع هذا السر التجريبي:

```text
whsec_d2F5bG9jay1kb2NzLXNhbXBsZS1zaWduaW5nLXNlY3JldC0zMmIh
```

وهو لا يوقّع شيئًا حقيقيًا. غيّر حرفًا واحدًا في المحتوى وتعيد الاثنتان false.

## الرد وإعادة المحاولة {/* #answering-and-retries */}

أجب بأي رمز `2xx` خلال 10 ثوانٍ. وأي رد آخر، أو عدم الرد، محاولة فاشلة. يعيد Waylock المحاولة بعد 5 ثوانٍ، ثم 5 دقائق، ثم 30 دقيقة، ثم ساعتين، ثم 5 ساعات، ثم 10 ساعات، ثم 10 ساعات: ثماني محاولات في المجموع، على مدى يزيد قليلًا على 27 ساعة. وإن أجبت بـ `410 Gone`، يوقف Waylock العنوان فورًا.

والعنوان الذي يستمر في الفشل خمسة أيام يوقفه Waylock. ويقول سطره **أوقفه Waylock**. أصلح العنوان، ثم اختر **إعادة التشغيل**.

يعرض **سجل الإرسال** في كل عنوان كل رسالة والرد عليها ورقم المحاولة، مع وقت المحاولة التالية. وترسل **إعادة الإرسال** رسالة من جديد بمعرّف `webhook-id` نفسه.

## استبدال السر {/* #replacing-the-secret */}

اختر **استبدال السر**. طوال 24 ساعة بعد ذلك تحمل كل رسالة توقيعين، واحدًا من كل سر، ليتمكن نظامك من الانتقال من دون أن يفقد رسالة. وبعدها يوقّع السر الجديد وحده.

## إيقاف عنوان مؤقتًا أو إزالته {/* #pausing-or-removing-an-address */}

- **إيقاف مؤقت** يوقف العنوان. لا يُرسل شيء ولا ينتظر شيء في الدور خلال التوقف. و**إعادة التشغيل** ترسل الأحداث الجديدة من تلك اللحظة.
- **إزالة**، ثم الضغط مرة أخرى، تحذف العنوان. ولا يُرسل إليه شيء بعد ذلك.

تتسع المجانية لعدد 3 عناوين webhook في الوقت نفسه، وPro لعدد 20، والعائلية لعدد 40.
