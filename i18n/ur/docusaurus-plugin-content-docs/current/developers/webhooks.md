---
id: webhooks
title: Waylock کے ویب ہُکس
description: "ہر ایونٹ جو Waylock بھیج سکتا ہے، نمونے کے پیغام، Standard Webhooks دستخط کی جانچ، دوبارہ کوشش کا شیڈول، اور پتہ روکنے یا ہٹانے کا طریقہ۔"
sidebar_label: ویب ہُکس
sidebar_position: 5
slug: /developers/webhooks
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# ویب ہُکس

<GuideByline path="/guide/developers/webhooks/" />

**جب کچھ ہوتا ہے، جیسے کوئی اسٹاپ ڈیلیور ہو گیا، تو Waylock آپ کے پتے پر دستخط شدہ پیغام بھیجتا ہے۔** آپ کا سسٹم دستخط چیک کرتا ہے، پھر جو چاہیے وہ [رسائی کی کلید](./access-keys.md) سے لے لیتا ہے۔ پتے [دوسری ایپس](https://waylock.aoneahsan.com/account/apps) میں **ویب ہُکس** کے نیچے شامل ہوتے ہیں۔

## پتہ شامل کرنا {/* #adding-an-address */}

1. **پتہ شامل کریں** چنیں۔
2. پورا `https://` پتہ لکھیں، پورٹ 443 یا 8443 پر، جس میں یوزر نیم یا پاس ورڈ نہ ہو، جیسے `https://hooks.your-depot.co.uk/waylock`۔
3. چاہیں تو نوٹ لکھیں، اور **کب بھیجیں** کے نیچے کم از کم ایک ایونٹ چنیں۔
4. **لکھی ہوئی تفصیل بھی بھیجیں** کو بند رہنے دیں، سوائے اس کے کہ آپ کے سسٹم کو وہ چند چیزیں چاہییں جو اس سے شامل ہوتی ہیں ([نیچے دیکھیں](#include-what-was-written))۔
5. دستخطی خفیہ کلید کاپی کریں۔ یہ `whsec_` سے شروع ہوتی ہے، اور رسائی کی کلید کی طرح یہ بھی صرف سائن اِن کے دس منٹ کے اندر دوبارہ نظر آتی ہے۔

Waylock صرف عوامی پتوں پر بھیجتا ہے۔ نجی نیٹ ورک کے اندر کا پتہ، Waylock کے اپنے ڈومین کا پتہ یا Supabase کا پتہ رد کر دیا جاتا ہے۔

## پیغام کیسا ہوتا ہے {/* #what-a-message-looks-like */}

ہر پیغام JSON باڈی کے ساتھ ایک `POST` ہوتا ہے:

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

`data` میں ریکارڈ کی `id`، اس کی `kind` اور `occurred_at` ہوتی ہے۔ اس کے سوا کچھ نہیں، جب تک آپ **لکھی ہوئی تفصیل بھی بھیجیں** پر نشان نہ لگائیں۔ کوآرڈینیٹس کسی پیغام میں کبھی نہیں جاتے، نشان ہو یا نہ ہو۔

`webhook-id` ہر دوبارہ کوشش پر اور **دوبارہ بھیجیں** چننے پر وہی رہتی ہے، تاکہ آپ کا سسٹم پہلے سے ملی ہوئی کاپی کو نظر انداز کر سکے۔

## ایونٹ {/* #events */}

| ایونٹ | کب بھیجا جاتا ہے | `data.kind` | `data.id` کس کی ہے |
|---|---|---|---|
| `place.saved` | جگہ محفوظ ہوئی | `place` | جگہ |
| `place.updated` | محفوظ جگہ بدلی | `place` | جگہ |
| `place.removed` | محفوظ جگہ حذف ہوئی | `place` | جگہ |
| `route.planned` | راستے کا منصوبہ بنا | `route` | منصوبہ |
| `route.started` | منصوبہ شروع ہوا (`status` بدل کر `active`) | `route` | منصوبہ |
| `route.updated` | منصوبے میں کچھ اور بدلا، آرکائیو کرنا بھی | `route` | منصوبہ |
| `route.finished` | منصوبہ مکمل ہوا (`status` بدل کر `completed`) | `route` | منصوبہ |
| `route.deleted` | منصوبہ حذف ہوا | `route` | منصوبہ |
| `stop.delivered` | باقی اسٹاپ پر “ڈیلیور ہو گیا” لکھا گیا | `stop` | اسٹاپ |
| `stop.failed` | باقی اسٹاپ پر “ڈیلیور نہیں ہو سکا” لکھا گیا | `stop` | اسٹاپ |
| `stop.skipped` | باقی اسٹاپ چھوڑ دیا گیا | `stop` | اسٹاپ |
| `household.member_joined` | کوئی آپ کے گھرانے میں شامل ہوا، یا کسی گھرانے میں آپ کی شمولیت ہوئی | `household` | گھرانہ |
| `household.member_left` | کسی نے آپ کا گھرانہ چھوڑا، یا آپ نے کوئی گھرانہ چھوڑا | `household` | گھرانہ |
| `plan.changed` | آپ کا پلان بدلا | `plan` | پلان کا ریکارڈ |
| `webhook.test` | آپ نے **ٹیسٹ بھیجیں** چنا | | |

تبدیلی کہیں بھی ہو، ایونٹ بھیجا جاتا ہے: ایپ میں، ویب سائٹ پر، کلید سے یا اسسٹنٹ سے۔ گھرانے کا ایونٹ گھرانے کے مالک کو اور اس شخص کو جاتا ہے جس کے بارے میں ہے، اور اس میں کبھی نہیں لکھا ہوتا کہ کون شامل ہوا یا کس نے چھوڑا۔

مختصر پیغام، جیسا ہر ایونٹ عام طور پر بھیجتا ہے:

```json
{"type":"route.started","timestamp":"2026-11-21T06:52:17.204Z","data":{"id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","kind":"route","occurred_at":"2026-11-21T06:52:17.204Z"}}
```

```json
{"type":"household.member_joined","timestamp":"2026-11-21T18:03:41.930Z","data":{"id":"e71a4c9b-0d2f-4b86-a3e5-9c1d7f2b6a04","kind":"household","occurred_at":"2026-11-21T18:03:41.930Z"}}
```

```json
{"type":"plan.changed","timestamp":"2026-11-21T09:15:02.118Z","data":{"id":"3b8e1f5a-6c2d-4a97-b0e4-d5f9a2c7e183","kind":"plan","occurred_at":"2026-11-21T09:15:02.118Z"}}
```

ٹیسٹ کا پیغام:

```json
{"type":"webhook.test","timestamp":"2026-11-21T10:30:00.000Z","data":{"message":"Test event"}}
```

### لکھی ہوئی تفصیل بھی بھیجیں {/* #include-what-was-written */}

کسی پتے کے لیے اس خانے پر نشان ہو تو اس کے پیغاموں میں چند چیزیں بڑھ جاتی ہیں:

| حصہ | کیا بڑھتا ہے |
|---|---|
| جگہیں | `label` |
| راستوں کے منصوبے | `route_kind` (`simple`، `delivery` یا `trip`) اور `status` |
| اسٹاپس | `plan_id`، `seq` اور `status` |
| گھرانہ، پلان | کچھ نہیں |

```json
{"type":"stop.failed","timestamp":"2026-11-21T12:41:09.655Z","data":{"id":"c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37","kind":"stop","occurred_at":"2026-11-21T12:41:09.655Z","plan_id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","seq":4,"status":"failed"}}
```

```json
{"type":"place.saved","timestamp":"2026-11-21T08:02:33.071Z","data":{"id":"9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70","kind":"place","occurred_at":"2026-11-21T08:02:33.071Z","label":"Depot gate B"}}
```

کوآرڈینیٹس، Google کی جگہ ID، آغاز یا اختتام کی جگہ، اسٹاپ کی پکی جگہیں، پارسل کے نوٹ یا تصویریں، ای میل یا کسی اور کا نام کبھی نہیں جاتا۔ اس سے زیادہ کچھ چاہیے ہو تو کلید سے ریکارڈ لے لیں۔

## دستخط چیک کرنا {/* #checking-the-signature */}

Waylock ہر پیغام پر <NewTabLink href="https://www.standardwebhooks.com/" rel="noopener noreferrer nofollow">Standard Webhooks</NewTabLink> کے طریقے سے دستخط کرتا ہے۔ دستخط اس متن پر ہوتے ہیں: `webhook-id`، ایک نقطہ، `webhook-timestamp`، ایک نقطہ، اور اصل باڈی، بالکل ویسی جیسی ملی۔ دستخط اس متن کا HMAC-SHA256 ہے، جس کی کلید آپ کی خفیہ کلید میں `whsec_` کے بعد کا حصہ base64 سے کھول کر بنتی ہے، پھر نتیجہ base64 میں لکھا جاتا ہے اور اس کے شروع میں `v1,` لگتا ہے۔ خفیہ کلید بدلنے کے دوران `webhook-signature` میں خالی جگہ سے الگ کیے ہوئے ایک سے زیادہ دستخط ہو سکتے ہیں۔ ان میں سے کوئی ایک بھی مل جائے تو پیغام قبول کریں۔

اصل باڈی ہی چیک کریں، وہ JSON کبھی نہیں جسے آپ نے کھول کر دوبارہ لکھا ہو، اور جس کا وقت ابھی سے پانچ منٹ سے زیادہ ہٹ کر ہو اسے رد کر دیں۔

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

### جانچنے کے لیے ایک پیغام {/* #a-message-to-test-against */}

اوپر کے دونوں فنکشن [پہلے دکھائے گئے پیغام](#what-a-message-looks-like) کے لیے true دیتے ہیں، جب `now` کی قیمت `1795262340` ہو اور خفیہ کلید یہ نمونے والی ہو:

```text
whsec_d2F5bG9jay1kb2NzLXNhbXBsZS1zaWduaW5nLXNlY3JldC0zMmIh
```

اس سے کسی اصلی چیز پر دستخط نہیں ہوتے۔ باڈی کا ایک حرف بدل دیں تو دونوں false دیتے ہیں۔

## جواب اور دوبارہ کوششیں {/* #answering-and-retries */}

10 سیکنڈ کے اندر کوئی بھی `2xx` جواب دیں۔ کوئی اور جواب، یا جواب نہ آنا، ناکام کوشش ہے۔ Waylock پھر 5 سیکنڈ، 5 منٹ، 30 منٹ، 2 گھنٹے، 5 گھنٹے، 10 گھنٹے اور 10 گھنٹے بعد دوبارہ کوشش کرتا ہے: کل آٹھ کوششیں، 27 گھنٹے سے کچھ زیادہ میں۔ جواب `410 Gone` ہو تو Waylock وہ پتہ فوراً بند کر دیتا ہے۔

جو پتہ پانچ دن تک ناکام ہوتا رہے، Waylock اسے بند کر دیتا ہے۔ اس کی سطر میں **Waylock نے بند کر دیا** لکھا ہوتا ہے۔ پتہ ٹھیک کریں، پھر **دوبارہ آن کریں** چنیں۔

ہر پتے کے **ترسیل کا ریکارڈ** میں ہر پیغام، اس کا جواب اور کوشش کا نمبر ہوتا ہے، ساتھ میں اگلی کوشش کا وقت۔ **دوبارہ بھیجیں** اسی `webhook-id` کے ساتھ پیغام پھر بھیجتا ہے۔

## خفیہ کلید بدلنا {/* #replacing-the-secret */}

**خفیہ کلید بدلیں** چنیں۔ اگلے 24 گھنٹے ہر پیغام پر دو دستخط ہوتے ہیں، ہر خفیہ کلید کا ایک، تاکہ آپ کا سسٹم کوئی پیغام کھوئے بغیر نئی پر آ جائے۔ اس کے بعد دستخط صرف نئی خفیہ کلید سے ہوتے ہیں۔

## پتہ روکنا یا ہٹانا {/* #pausing-or-removing-an-address */}

- **روکیں** اسے روک دیتا ہے۔ رکنے کے دوران نہ کچھ بھیجا جاتا ہے، نہ قطار میں لگتا ہے۔ **دوبارہ آن کریں** کے بعد سے نئے ایونٹ بھیجے جاتے ہیں۔
- **ہٹائیں**، پھر دوبارہ دبائیں، تو پتہ حذف ہو جاتا ہے۔ اب اس پر کچھ نہیں بھیجا جاتا۔

ایک وقت میں مفت پلان میں 3 ویب ہُک پتے آتے ہیں، Pro میں 20 اور فیملی میں 40۔
