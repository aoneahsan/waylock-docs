---
id: changelog
title: "Waylock के डेवलपर बदलाव"
description: "Waylock के API, असिस्टेंट के MCP पते, साइन किए हुए वेबहुक और दो-चरणीय साइन इन के बदलाव तारीख़ के साथ, नए सबसे पहले, ताकि दिखे कि क्या कब बदला।"
sidebar_label: बदलावों की सूची
sidebar_position: 7
slug: /developers/changelog
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# डेवलपर बदलाव

<GuideByline path="/guide/developers/changelog/" />

बाहरी ऐप Waylock में कहाँ तक पहुँच सकते हैं, इसके बदलाव, नए सबसे पहले। API अभी जैसा चलता है, वह हमेशा [OpenAPI दस्तावेज़](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json) में है।

## 21 नवंबर 2026 {/* #21-november-2026 */}

पहला वर्शन, `v1`, चालू हुआ।

- **API** `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1` पर: सेव की गई जगहें, रूट योजनाएँ, स्टॉप और सफ़र के स्टॉप की माँग पढ़ने, बदलने और हटाने के लिए; “परिवार” और “प्लान और इस्तेमाल” पढ़ने के लिए। [API](./api.md)
- **एक्सेस कुंजियाँ** (`wl_pat_…`), हर हिस्से के लिए पढ़ें, बदलें और हटाएँ की टिक के साथ। जो कुंजी कुछ बदल सकती है, उसकी आख़िरी तारीख़ हमेशा होती है। [एक्सेस कुंजियाँ](./access-keys.md)
- **MCP** `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp` पर, Claude, ChatGPT, Claude Code और Cursor के लिए। असिस्टेंट के हटाने को 10 मिनट तक आपकी हाँ का इंतज़ार रहता है। [असिस्टेंट](./assistants.md)
- **वेबहुक** 14 घटनाओं के लिए, साथ में `webhook.test`, Standard Webhooks के तरीके से साइन किए हुए। [वेबहुक](./webhooks.md)
- **दो-चरणीय साइन इन** वेबसाइट और Android ऐप पर, दस रिकवरी कोड के साथ, और चाहें तो ब्राउज़र या फ़ोन को सात दिन याद रखने के साथ। [दो-चरणीय साइन इन](./two-step-sign-in.md)
- कैलेंडर फ़ीड नहीं: रूट योजनाओं में तारीख़ नहीं होती।
