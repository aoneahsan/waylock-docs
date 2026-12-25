---
id: api
title: "Waylock API"
description: "Waylock का REST API: मूल पता, Authorization हेडर, जवाब का ढाँचा, गड़बड़ियाँ, कर्सर वाले पेज, अनुरोधों की सीमा, और हर संसाधन curl के उदाहरण के साथ।"
sidebar_label: API
sidebar_position: 3
slug: /developers/api
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Waylock API

<GuideByline path="/guide/developers/api/" />

**Waylock API आपकी अपनी जगहों, रूट योजनाओं, स्टॉप और सफ़र के स्टॉप की माँग के लिए JSON वाला REST API है।** हर अनुरोध में एक [एक्सेस कुंजी](./access-keys.md) होती है और वह एक ही मूल पते पर जाता है:

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1
```

[OpenAPI दस्तावेज़](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json) में हर पता और फ़ील्ड है, और वह फ़ील्ड की उसी सूची से बनता है जिससे API चलता है। उसके लिए कुंजी नहीं चाहिए, और उसकी [Markdown कॉपी](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.md) भी है। नीचे के उदाहरण पहले शेल के दो वेरिएबल तय करते हैं:

```bash
export WAYLOCK_API="https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1"
export WAYLOCK_KEY="wl_pat_…"   # from Other apps → Access keys
```

## अनुरोध में कुंजी भेजना {/* #signing-requests */}

कुंजी को bearer टोकन के रूप में भेजें:

```bash
curl "$WAYLOCK_API/routes" -H "Authorization: Bearer $WAYLOCK_KEY"
```

अनुरोध आपकी ओर से होता है। उसे वही रिकॉर्ड दिखते हैं जो आपको Waylock में दिखते हैं, उन हिस्सों में जिन पर कुंजी की टिक है, और किसी और का कुछ नहीं। API आपके जोड़े असिस्टेंट का साइन इन टोकन भी लेता है, हालाँकि असिस्टेंट आम तौर पर [MCP](./assistants.md) से आते हैं।

बॉडी JSON में होती है, `Content-Type: application/json` के साथ, 64 KB तक। जो फ़ील्ड संसाधन की सूची में नहीं है वह ठुकराया जाता है, कभी अनदेखा नहीं किया जाता।

## जवाब में क्या आता है {/* #what-comes-back */}

एक रिकॉर्ड `data` के अंदर आता है:

```json
{ "data": { "id": "9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70", "label": "Depot gate B", "source": "manual" } }
```

सूची पेज के रूप में आती है, `meta` के साथ:

```json
{ "data": [ { "id": "…" }, { "id": "…" } ], "meta": { "next_cursor": "eyJyIjoi…", "limit": 20 } }
```

बनाने का जवाब `201` और नया रिकॉर्ड होता है। हटाने का जवाब बिना बॉडी के `204` होता है, या असिस्टेंट ने कहा हो तो `202` ([हटाना](#deleting) देखें)।

## गड़बड़ियाँ {/* #errors */}

हर गड़बड़ी का ढाँचा एक ही है। `message` ऐसा वाक्य है जिसे किसी को दिखाया जा सकता है; हमें लिखते समय `correlation_id` बताएँ।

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

| स्थिति | `code` | कब |
|---|---|---|
| 400 | `invalid_request` | कोई फ़ील्ड नहीं है, उसकी अनुमति नहीं है या उसका रूप ग़लत है (`details.issues` में हर एक लिखा है), बॉडी JSON नहीं है, जोड़ा गया रिकॉर्ड आपका नहीं है, या कर्सर का समय निकल गया |
| 401 | `invalid_token` | कुंजी नहीं है, या वह ग़लत, ख़त्म या हटाई हुई है |
| 403 | `scope_required` | कुंजी पर इसकी टिक नहीं है। कौन-सी टिक चाहिए, यह `details.scope` में है |
| 404 | `not_found` | आपके खाते में इस id का कुछ नहीं है, किसी और की id और ग़लत रूप की id भी इसी में आती हैं |
| 405 | `method_not_allowed` | पता है, पर इस मेथड के लिए नहीं, जैसे `/households` पर `POST` |
| 409 | `conflict` | सफ़र के किसी नियम ने बदलाव ठुकराया, जैसे पूरी हो चुकी योजना में नया स्टॉप। कौन-सा, यह `message` में है |
| 413 | `payload_too_large` | बॉडी 64 KB से बड़ी है |
| 429 | `rate_limited` | बहुत सारे अनुरोध। `Retry-After` जितने सेकंड रुकें |
| 500 | `internal` | हमारी तरफ़ कुछ गड़बड़ हुई |

## नतीजों के पेज {/* #pages-of-results */}

सूची में 20 रिकॉर्ड आते हैं, जब तक आप `limit` से 1 से 50 के बीच न माँगें। और बाकी हों, तो `meta.next_cursor` में कर्सर होता है; उसे उसी क्वेरी के साथ `cursor` में वापस भेजें। वह `null` हो, तो सब मिल चुके हैं।

```bash
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50&cursor=eyJyIjoi…" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
```

कर्सर 15 मिनट चलता है और सिर्फ़ उसी क्वेरी के लिए काम करता है जिससे वह बना। उसके बाद उसके बिना फिर शुरू करें। हर सूची के क्रम `sort` में और उसके फ़िल्टर `field.eq=value` के रूप में नीचे लिखे हैं।

## अनुरोधों की सीमा {/* #rate-limits */}

- हर कुंजी या असिस्टेंट के लिए **एक मिनट में 120 अनुरोध**।
- आपके लिए **रोज़ के अनुरोध**, सभी कुंजियाँ और असिस्टेंट मिलाकर: मुफ़्त में 5,000, Pro में 50,000, परिवार प्लान में 100,000। दिन UTC की आधी रात को फिर शुरू होता है।

जवाबों में `RateLimit-Limit`, `RateLimit-Remaining` और `RateLimit-Reset` होते हैं (दोनों में से जो सीमा ज़्यादा कसी हो, उसके फिर शुरू होने तक के सेकंड)। `429` में `Retry-After` भी होता है। ठुकराए गए अनुरोध भी गिने जाते हैं, इसलिए बिना रुके बार-बार कोशिश करने से अनुरोध ठुकराए ही जाते रहते हैं।

## हटाना {/* #deleting */}

**हटाएँ** की टिक वाली कुंजी से `DELETE` रिकॉर्ड को तुरंत हटाता है और जवाब `204` देता है।

जब असिस्टेंट कुछ हटाने को कहता है, तो तुरंत कुछ नहीं हटता। API का जवाब `202` होता है:

```json
{
  "data": {
    "status": "pending_confirmation",
    "confirm_url": "https://waylock.aoneahsan.com/developers/confirm/2d7c9e14-5a3b-4f86-8e0d-b1c4a7f3e952",
    "expires_at": "2026-11-21T10:22:00.000Z"
  }
}
```

व्यक्ति लिंक खोलता है, देखता है कि क्या हटाने को कहा गया, और **हटाएँ** या **रहने दें** चुनता है। 10 मिनट बाद अनुरोध ख़त्म हो जाता है और कुछ नहीं हटता। इसके बारे में और [असिस्टेंट](./assistants.md#deletes-wait-for-your-yes) में पढ़ें।

## लोकेशन {/* #locations */}

`origin`, `destination`, स्टॉप का `place_snapshot` और सफ़र की माँग का `chosen_place` ऐप के अपने रूप में लोकेशन हैं: Google की कोई जगह, या आपका अपना पिन।

```json
{ "kind": "google_place", "placeId": "ChIJdd4hrwug2EcRmSrV3Vo6llI", "userLabel": "Depot" }
{ "kind": "manual", "lat": 51.5072, "lng": -0.1276, "userLabel": "Back gate" }
```

`userLabel` ज़रूरी नहीं है। लोकेशन API से इसलिए मिलती हैं क्योंकि वे आपके अपने रिकॉर्ड हैं; [वेबहुक](./webhooks.md) में वे कभी नहीं जातीं।

## सेव की गई जगहें {/* #saved-places */}

आपके सेव किए नाम और पिन, नए सबसे पहले। `kind` हमेशा `custom` होता है, यानी आपकी ख़ुद सेव की गई जगह। `source` पिन के लिए `manual` है (`latitude` और `longitude` भेजें) या `google_place` (`place_id` भेजें)।

- **पते:** `GET /places` · `POST /places` · `GET`, `PATCH`, `DELETE /places/{id}`
- **क्रम:** `-created_at` (अपने आप यही), `created_at`
- **फ़ील्ड:** `id`, `kind`, `label`, `source`, `place_id`, `latitude`, `longitude`, `created_at`, `updated_at`
- **आप भेजते हैं:** `label` (120 अक्षरों तक) और `source`, दोनों ज़रूरी; `place_id`, `latitude`, `longitude`

```bash
curl -X POST "$WAYLOCK_API/places" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"label": "Depot gate B", "source": "manual", "latitude": 53.4794, "longitude": -2.2453}'
```

## रूट योजनाएँ {/* #route-plans */}

डिलीवरी के चक्कर, सफ़र और सीधे रूट, नए सबसे पहले। `kind` `simple`, `delivery` या `trip` होता है, और योजना का प्रकार बाद में नहीं बदलता। `status` एक ही दिशा में चलता है: `draft` → `active` (शुरू हुई) → `completed` (पूरी हुई), और इनमें से कोई भी → `archived`। नई योजना `draft` या `active` से शुरू होती है। शुरू और अंत की जगहें सिर्फ़ तब तक बदलती हैं जब तक योजना ड्राफ़्ट हो। `settings` में योजना की सेटिंग्स वैसी ही रहती हैं जैसी ऐप ने सेव कीं; ख़ुद लिखने से पहले ऐप में बनी कोई योजना पढ़ लें। `optimisation_version` गिनता है कि सबसे अच्छा क्रम कितनी बार निकाला गया।

- **पते:** `GET /routes` · `POST /routes` · `GET`, `PATCH`, `DELETE /routes/{id}`
- **फ़िल्टर:** `status.eq`
- **क्रम:** `-created_at` (अपने आप यही), `created_at`
- **फ़ील्ड:** `id`, `kind`, `status`, `origin`, `destination`, `settings`, `optimisation_version`, `created_at`, `updated_at`
- **आप भेजते हैं:** `kind` और `origin`, दोनों ज़रूरी; `status`, `destination` (चक्कर आख़िरी स्टॉप पर ख़त्म होता हो तो इसे छोड़ दें), `settings`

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

ऊपर `settings` छोड़ दिया गया है। वह हर योजना में होता है, ऐप के अपने रूप में।

चक्कर पूरा करें:

```bash
curl -X PATCH "$WAYLOCK_API/routes/6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

## स्टॉप {/* #stops */}

आपकी योजनाओं के स्टॉप। `seq` योजना में स्टॉप का नंबर है, 0 से शुरू, जिसे Waylock तय करता है। नया स्टॉप ड्राफ़्ट या शुरू हो चुकी योजना के आख़िर में जाता है, `pending` के रूप में; एक योजना में ज़्यादा से ज़्यादा 100 होते हैं। `constraints` में पक्की जगहें और समय सीमाएँ वैसी ही रहती हैं जैसी ऐप ने सेव कीं। नतीजा एक ही बार लिखा जाता है, `pending` से `delivered`, `failed` या `skipped`, और कब, यह `completed_at` में दर्ज होता है। नतीजे वाला स्टॉप अंतिम है: वह न बदल सकता है, न खिसक सकता है, न हटाया जा सकता है। स्टॉप अपनी योजना में ही रहता है; उसे दूसरी में ले जाना हो, तो यहाँ से हटाकर वहाँ जोड़ें। जिस स्टॉप का नतीजा बाकी है, उसे हटाने पर नंबरों के बीच की ख़ाली जगह भर जाती है।

- **पते:** `GET /stops` · `POST /stops` · `GET`, `PATCH`, `DELETE /stops/{id}`
- **फ़िल्टर:** `plan_id.eq`
- **क्रम:** `seq`, `-seq`, `created_at`, `-created_at`
- **फ़ील्ड:** `id`, `plan_id`, `seq`, `place_snapshot`, `constraints`, `status`, `completed_at`, `created_at`, `updated_at`
- **आप भेजते हैं:** `plan_id` और `place_snapshot`, दोनों ज़रूरी; `constraints`; नतीजा लिखने के लिए `status`

चक्कर के आख़िर में एक डिलीवरी जोड़ें:

```bash
curl -X POST "$WAYLOCK_API/stops" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24", "place_snapshot": {"kind": "manual", "lat": 53.4668, "lng": -2.3197, "userLabel": "Unit 4, Trafford Park"}}'
```

उसे डिलीवर हुआ लिखें:

```bash
curl -X PATCH "$WAYLOCK_API/stops/c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "delivered"}'
```

## सफ़र के स्टॉप की माँग {/* #trip-stop-requests */}

सफ़र में माँगे गए स्टॉप, जैसे 50 से 60 km आगे ईंधन, पुराने सबसे पहले। `anchor` बताता है कि सीमा कहाँ से नापी जाती है: `origin`, यानी सफ़र की शुरुआत, या `previous_stop`। `chosen_place` वह जगह है जो इस माँग के लिए चुनी गई, जब चुन ली जाए।

- **पते:** `GET /trip_requests` · `POST /trip_requests` · `GET`, `PATCH`, `DELETE /trip_requests/{id}`
- **फ़िल्टर:** `plan_id.eq`
- **क्रम:** `created_at` (अपने आप यही), `-created_at`
- **फ़ील्ड:** `id`, `plan_id`, `seq`, `query`, `range_start_meters`, `range_end_meters`, `anchor`, `chosen_place`, `created_at`, `updated_at`
- **आप भेजते हैं:** `plan_id`, `seq` (0 से 99), `query` (120 अक्षरों तक), `range_start_meters`, `range_end_meters` और `anchor`, सभी ज़रूरी; `chosen_place`

```bash
curl -X POST "$WAYLOCK_API/trip_requests" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "b85d2c6f-1e4a-4b37-9c08-7f3e2a1d6b59", "seq": 0, "query": "fuel", "range_start_meters": 50000, "range_end_meters": 60000, "anchor": "origin"}'
```

## परिवार, सिर्फ़ पढ़ना {/* #family-read-only */}

परिवार समूह में दूसरे लोग भी होते हैं, इसलिए Waylock के बाहर से उसे सिर्फ़ पढ़ा जा सकता है, कुंजी में चाहे जो हो: `POST`, `PATCH` या `DELETE` का जवाब `405` है। दोनों के लिए **परिवार** की टिक चाहिए (`family:read`)।

| पता | उसमें क्या है |
|---|---|
| `GET /households`, `GET /households/{id}` | आपके परिवार समूह का `name`, उसकी `seat_limit`, और उसमें आपकी `role`: `owner` या `member`। उसमें और कौन है, यह कभी नहीं |
| `GET /household_memberships`, `GET /household_memberships/{id}` | परिवार समूह में आपकी अपनी जगह: `household_id`, `role`, `accepted_at` |

```bash
curl "$WAYLOCK_API/households" -H "Authorization: Bearer $WAYLOCK_KEY"
```

## प्लान और इस्तेमाल, सिर्फ़ पढ़ना {/* #plan-and-usage-read-only */}

दोनों के लिए **प्लान और इस्तेमाल** की टिक चाहिए (`usage:read`), और दोनों `GET` के अलावा हर चीज़ का जवाब `405` देते हैं।

| पता | उसमें क्या है |
|---|---|
| `GET /plan`, `GET /plan/{id}` | आपका प्लान: `plan_code` (`free`, `pro`, `family` या कोई और कोड), `plan_name`, `source` (`play`, `polar`, `admin` या `referral`), आपका `ai_level` (`spark`, `pulse` या `surge`), `starts_at`, `ends_at` |
| `GET /usage`, `GET /usage/{id}` | आपकी गिनती: `period` में UTC का दिन या महीना, `kind` में क्या गिना गया (जैसे `route_requests` या `ai_calls`), और अब तक का `count` |
| `GET /token` | इस अनुरोध की कुंजी क्या है और उसके पास कौन-से स्कोप हैं। कोई टिक नहीं चाहिए ([उदाहरण](./access-keys.md#checking-what-a-key-can-do)) |

```bash
curl "$WAYLOCK_API/usage" -H "Authorization: Bearer $WAYLOCK_KEY"
```

भुगतान, ख़रीद के टोकन और Polar के सब्सक्रिप्शन की जानकारी यहाँ कभी नहीं होती।
