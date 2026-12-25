---
id: webhooks
title: "Waylock के वेबहुक"
description: "Waylock जो भी घटना भेज सकता है, नमूना संदेशों के साथ, Standard Webhooks का साइन कैसे जाँचें, दोबारा कोशिश का समय, और पता कैसे रोकें या हटाएँ।"
sidebar_label: वेबहुक
sidebar_position: 5
slug: /developers/webhooks
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# वेबहुक

<GuideByline path="/guide/developers/webhooks/" />

**कुछ होने पर, जैसे स्टॉप डिलीवर होने पर, Waylock आपके पते पर साइन किया हुआ संदेश भेजता है।** आपका सिस्टम साइन जाँचता है, फिर [एक्सेस कुंजी](./access-keys.md) से ज़रूरत की जानकारी लेता है। पते [दूसरे ऐप](https://waylock.aoneahsan.com/account/apps) में **वेबहुक** के नीचे जोड़े जाते हैं।

## पता जोड़ना {/* #adding-an-address */}

1. **पता जोड़ें** चुनें।
2. पोर्ट 443 या 8443 का पूरा `https://` पता लिखें, जिसमें यूज़रनेम या पासवर्ड न हो, जैसे `https://hooks.your-depot.co.uk/waylock`।
3. चाहें तो नोट जोड़ें, और **कब भेजें** में कम से कम एक घटना चुनें।
4. **जो लिखा गया, वह भी भेजें** को बंद ही रहने दें, जब तक आपके सिस्टम को वह थोड़ी-सी जानकारी न चाहिए जो इससे जुड़ती है ([नीचे](#include-what-was-written) देखें)।
5. साइनिंग सीक्रेट कॉपी करें। वह `whsec_` से शुरू होता है, और कुंजी की तरह साइन इन के दस मिनट के अंदर ही फिर दिखता है।

Waylock सिर्फ़ सार्वजनिक पतों पर भेजता है। निजी नेटवर्क के अंदर का, Waylock के अपने डोमेन का या Supabase का पता ठुकरा दिया जाता है।

## संदेश कैसा दिखता है {/* #what-a-message-looks-like */}

हर संदेश JSON बॉडी वाला `POST` होता है:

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

`data` में रिकॉर्ड की `id`, उसका `kind` और `occurred_at` होता है। **जो लिखा गया, वह भी भेजें** पर टिक न हो, तो और कुछ नहीं। निर्देशांक संदेश में कभी नहीं जाते, उस टिक के साथ भी नहीं।

हर दोबारा कोशिश पर और **फिर भेजें** चुनने पर `webhook-id` वही रहता है, ताकि आपका सिस्टम पहले मिली कॉपी को अनदेखा कर सके।

## घटनाएँ {/* #events */}

| घटना | कब भेजी जाती है | `data.kind` | `data.id` किसकी है |
|---|---|---|---|
| `place.saved` | कोई जगह सेव होने पर | `place` | जगह |
| `place.updated` | सेव की गई जगह बदलने पर | `place` | जगह |
| `place.removed` | सेव की गई जगह हटने पर | `place` | जगह |
| `route.planned` | रूट योजना बनने पर | `route` | योजना |
| `route.started` | योजना शुरू होने पर (`status` `active` हो जाता है) | `route` | योजना |
| `route.updated` | योजना में और कुछ भी बदलने पर, उसे आर्काइव करने पर भी | `route` | योजना |
| `route.finished` | योजना पूरी होने पर (`status` `completed` हो जाता है) | `route` | योजना |
| `route.deleted` | योजना हटने पर | `route` | योजना |
| `stop.delivered` | बाकी स्टॉप डिलीवर हुआ लिखे जाने पर | `stop` | स्टॉप |
| `stop.failed` | बाकी स्टॉप डिलीवर नहीं हो सका लिखे जाने पर | `stop` | स्टॉप |
| `stop.skipped` | बाकी स्टॉप छोड़े जाने पर | `stop` | स्टॉप |
| `household.member_joined` | कोई आपके परिवार समूह में शामिल हो, या आप किसी में शामिल हों | `household` | परिवार समूह |
| `household.member_left` | कोई आपका परिवार समूह छोड़े, या आप कोई छोड़ें | `household` | परिवार समूह |
| `plan.changed` | आपका प्लान बदलने पर | `plan` | प्लान का रिकॉर्ड |
| `webhook.test` | आपके **टेस्ट भेजें** चुनने पर | | |

बदलाव कहीं से भी हो, घटना भेजी जाती है: ऐप में, वेबसाइट पर, कुंजी से या असिस्टेंट से। परिवार समूह की घटना उसके मालिक को और उस व्यक्ति को जाती है जिसके बारे में वह है, और यह कभी नहीं बताती कि कौन शामिल हुआ या किसने छोड़ा।

छोटा संदेश, जैसा हर घटना अपने आप भेजती है:

```json
{"type":"route.started","timestamp":"2026-11-21T06:52:17.204Z","data":{"id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","kind":"route","occurred_at":"2026-11-21T06:52:17.204Z"}}
```

```json
{"type":"household.member_joined","timestamp":"2026-11-21T18:03:41.930Z","data":{"id":"e71a4c9b-0d2f-4b86-a3e5-9c1d7f2b6a04","kind":"household","occurred_at":"2026-11-21T18:03:41.930Z"}}
```

```json
{"type":"plan.changed","timestamp":"2026-11-21T09:15:02.118Z","data":{"id":"3b8e1f5a-6c2d-4a97-b0e4-d5f9a2c7e183","kind":"plan","occurred_at":"2026-11-21T09:15:02.118Z"}}
```

टेस्ट का संदेश:

```json
{"type":"webhook.test","timestamp":"2026-11-21T10:30:00.000Z","data":{"message":"Test event"}}
```

### जो लिखा गया, वह भी भेजें {/* #include-what-was-written */}

किसी पते के लिए इस पर टिक हो, तो उसके संदेशों में थोड़ी और जानकारी जुड़ती है:

| हिस्सा | क्या जुड़ता है |
|---|---|
| जगहें | `label` |
| रूट योजनाएँ | `route_kind` (`simple`, `delivery` या `trip`) और `status` |
| स्टॉप | `plan_id`, `seq` और `status` |
| परिवार समूह, प्लान | कुछ नहीं |

```json
{"type":"stop.failed","timestamp":"2026-11-21T12:41:09.655Z","data":{"id":"c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37","kind":"stop","occurred_at":"2026-11-21T12:41:09.655Z","plan_id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","seq":4,"status":"failed"}}
```

```json
{"type":"place.saved","timestamp":"2026-11-21T08:02:33.071Z","data":{"id":"9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70","kind":"place","occurred_at":"2026-11-21T08:02:33.071Z","label":"Depot gate B"}}
```

निर्देशांक, Google place ID, शुरू या अंत की जगहें, स्टॉप की पक्की जगहें, पार्सल के नोट या फ़ोटो, ईमेल, या किसी और का नाम कभी नहीं। इससे ज़्यादा कुछ चाहिए, तो कुंजी से रिकॉर्ड लें।

## साइन जाँचना {/* #checking-the-signature */}

Waylock हर संदेश को <NewTabLink href="https://www.standardwebhooks.com/" rel="noopener noreferrer nofollow">Standard Webhooks</NewTabLink> के तरीके से साइन करता है। साइन किया गया टेक्स्ट है `webhook-id`, एक डॉट, `webhook-timestamp`, एक डॉट, और मूल बॉडी, ठीक वैसी जैसी मिली। साइन उस टेक्स्ट का HMAC-SHA256 है, जिसकी कुंजी आपके सीक्रेट का `whsec_` के बाद वाला हिस्सा है, base64 से खोला हुआ; फिर नतीजे को base64 में बदलकर उसके आगे `v1,` लगाया जाता है। सीक्रेट बदले जाने के दौरान `webhook-signature` में ख़ाली जगह से अलग किए एक से ज़्यादा साइन हो सकते हैं; कोई एक भी मेल खाए, तो संदेश मान लें।

मूल बॉडी को ही जाँचें, उस JSON को कभी नहीं जिसे पढ़कर दोबारा लिखा गया हो, और ऐसा समय ठुकरा दें जो अभी से पाँच मिनट से ज़्यादा दूर हो।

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

### जाँचने के लिए एक संदेश {/* #a-message-to-test-against */}

ऊपर के दोनों फ़ंक्शन [पहले दिखाए गए संदेश](#what-a-message-looks-like) के लिए true लौटाते हैं, जब `now` `1795262340` हो और सीक्रेट यह नमूना हो:

```text
whsec_d2F5bG9jay1kb2NzLXNhbXBsZS1zaWduaW5nLXNlY3JldC0zMmIh
```

इससे असल में कुछ भी साइन नहीं होता। बॉडी का एक अक्षर बदलें, तो दोनों false लौटाते हैं।

## जवाब और दोबारा कोशिश {/* #answering-and-retries */}

10 सेकंड के अंदर कोई भी `2xx` जवाब दें। और कुछ भी, या कोई जवाब नहीं, नाकाम कोशिश है। Waylock 5 सेकंड, 5 मिनट, 30 मिनट, 2 घंटे, 5 घंटे, 10 घंटे और 10 घंटे बाद फिर कोशिश करता है: कुल आठ कोशिशें, 27 घंटे से थोड़े ज़्यादा में। जवाब `410 Gone` हो, तो Waylock पता तुरंत बंद कर देता है।

जो पता पाँच दिन तक नाकाम रहे, उसे Waylock बंद कर देता है। उसकी पंक्ति में **Waylock ने बंद किया** लिखा होता है; पता ठीक करें, फिर **फिर चालू करें** चुनें।

हर पते के **भेजने का लॉग** में हर संदेश, जवाब और कोशिश का नंबर दिखता है, अगली कोशिश के समय के साथ। **फिर भेजें** उसी `webhook-id` के साथ संदेश दोबारा भेजता है।

## सीक्रेट बदलना {/* #replacing-the-secret */}

**सीक्रेट बदलें** चुनें। अगले 24 घंटे हर संदेश पर दो साइन होते हैं, हर सीक्रेट का एक, ताकि आपका सिस्टम कोई संदेश छोड़े बिना नए पर आ सके। उसके बाद सिर्फ़ नया सीक्रेट साइन करता है।

## पता रोकना या हटाना {/* #pausing-or-removing-an-address */}

- **रोकें** उसे रोक देता है। रुके रहने पर न कुछ भेजा जाता है, न कतार में लगता है। **फिर चालू करें** से नई घटनाएँ तब से भेजी जाती हैं।
- **हटाएँ**, फिर दोबारा दबाने पर पता हट जाता है। उस पर और कुछ नहीं भेजा जाता।

मुफ़्त प्लान में एक साथ 3 वेबहुक पते रहते हैं, Pro में 20 और परिवार प्लान में 40।
