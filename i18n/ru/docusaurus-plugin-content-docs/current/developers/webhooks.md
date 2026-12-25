---
id: webhooks
title: "Вебхуки Waylock"
description: "Все события, которые отправляет Waylock, с примерами сообщений, проверка подписи Standard Webhooks, расписание повторов и как поставить адрес на паузу или удалить."
sidebar_label: Вебхуки
sidebar_position: 5
slug: /developers/webhooks
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Вебхуки

<GuideByline path="/guide/developers/webhooks/" />

**Когда что-то происходит, например остановка отмечена как доставленная, Waylock отправляет подписанное сообщение на ваш адрес.** Ваша система проверяет подпись и забирает нужное по [ключу доступа](./access-keys.md). Адреса добавляются в разделе [«Другие приложения»](https://waylock.aoneahsan.com/account/apps), под заголовком **Вебхуки**.

## Как добавить адрес {/* #adding-an-address */}

1. Нажмите **Добавить адрес**.
2. Введите полный адрес `https://` с портом 443 или 8443, без имени пользователя и пароля, например `https://hooks.your-depot.co.uk/waylock`.
3. Если хотите, добавьте заметку, а под заголовком **Когда отправлять** выберите хотя бы одно событие.
4. Не включайте **Добавлять записанное**, если вашей системе не нужны те несколько значений, которые оно добавляет (см. [ниже](#include-what-was-written)).
5. Скопируйте секрет подписи. Он начинается с `whsec_`, и, как и ключ, показать его снова можно, только если вы вошли не больше десяти минут назад.

Waylock отправляет только на публичные адреса. Адрес внутри частной сети, на доменах самого Waylock или на Supabase не принимается.

## Как выглядит сообщение {/* #what-a-message-looks-like */}

Каждое сообщение — это `POST` с телом в JSON:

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

В `data` есть `id` записи, её `kind` и `occurred_at`. Больше ничего, пока вы не отметите **Добавлять записанное**. Координаты в сообщениях не передаются никогда, с этой отметкой или без неё.

`webhook-id` остаётся тем же при каждом повторе и когда вы нажимаете **Отправить ещё раз**, поэтому ваша система может пропустить копию, которая у неё уже есть.

## События {/* #events */}

| Событие | Когда отправляется | `data.kind` | `data.id` |
|---|---|---|---|
| `place.saved` | Место сохранено | `place` | место |
| `place.updated` | Сохранённое место изменилось | `place` | место |
| `place.removed` | Сохранённое место удалено | `place` | место |
| `route.planned` | Создан план маршрута | `route` | план |
| `route.started` | План начат (`status` становится `active`) | `route` | план |
| `route.updated` | В плане изменилось что-то ещё, включая перенос в архив | `route` | план |
| `route.finished` | План завершён (`status` становится `completed`) | `route` | план |
| `route.deleted` | План удалён | `route` | план |
| `stop.delivered` | Остановка без итога отмечена как доставленная | `stop` | остановка |
| `stop.failed` | Остановка без итога отмечена как неудачная | `stop` | остановка |
| `stop.skipped` | Остановка без итога пропущена | `stop` | остановка |
| `household.member_joined` | Кто-то присоединился к вашей семье или вы присоединились к семье | `household` | семья |
| `household.member_left` | Кто-то вышел из вашей семьи или вы вышли из семьи | `household` | семья |
| `plan.changed` | Ваш тариф изменился | `plan` | запись о тарифе |
| `webhook.test` | Вы нажали **Отправить проверку** | | |

События приходят, где бы ни сделали изменение: в приложении, на сайте, по ключу или через ассистента. Событие о семье получают её владелец и тот, кого оно касается, и в нём никогда не сказано, кто присоединился или вышел.

Краткое сообщение, какими все события отправляются по умолчанию:

```json
{"type":"route.started","timestamp":"2026-11-21T06:52:17.204Z","data":{"id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","kind":"route","occurred_at":"2026-11-21T06:52:17.204Z"}}
```

```json
{"type":"household.member_joined","timestamp":"2026-11-21T18:03:41.930Z","data":{"id":"e71a4c9b-0d2f-4b86-a3e5-9c1d7f2b6a04","kind":"household","occurred_at":"2026-11-21T18:03:41.930Z"}}
```

```json
{"type":"plan.changed","timestamp":"2026-11-21T09:15:02.118Z","data":{"id":"3b8e1f5a-6c2d-4a97-b0e4-d5f9a2c7e183","kind":"plan","occurred_at":"2026-11-21T09:15:02.118Z"}}
```

Проверочное сообщение:

```json
{"type":"webhook.test","timestamp":"2026-11-21T10:30:00.000Z","data":{"message":"Test event"}}
```

### Добавлять записанное {/* #include-what-was-written */}

Если отметить это у адреса, в его сообщениях появятся ещё несколько значений:

| Часть | Что добавляется |
|---|---|
| Места | `label` |
| Планы маршрутов | `route_kind` (`simple`, `delivery` или `trip`) и `status` |
| Остановки | `plan_id`, `seq` и `status` |
| Семьи, тариф | Ничего |

```json
{"type":"stop.failed","timestamp":"2026-11-21T12:41:09.655Z","data":{"id":"c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37","kind":"stop","occurred_at":"2026-11-21T12:41:09.655Z","plan_id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","seq":4,"status":"failed"}}
```

```json
{"type":"place.saved","timestamp":"2026-11-21T08:02:33.071Z","data":{"id":"9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70","kind":"place","occurred_at":"2026-11-21T08:02:33.071Z","label":"Depot gate B"}}
```

Никогда не добавляются координаты, идентификаторы мест Google, начальная и конечная точки, закреплённые места остановки, заметки о посылках и фотографии, адрес почты и чужое имя. Если нужно больше, получите запись по ключу.

## Как проверить подпись {/* #checking-the-signature */}

Waylock подписывает каждое сообщение по правилам <NewTabLink href="https://www.standardwebhooks.com/" rel="noopener noreferrer nofollow">Standard Webhooks</NewTabLink>. Подписывается такой текст: `webhook-id`, точка, `webhook-timestamp`, точка и тело сообщения ровно в том виде, в каком оно пришло. Подпись — это HMAC-SHA256 этого текста, где ключом служит часть вашего секрета после `whsec_`, раскодированная из base64; результат кодируется в base64, а перед ним ставится `v1,`. Пока секрет заменяется, в `webhook-signature` может быть несколько подписей через пробел; принимайте сообщение, если совпала хотя бы одна.

Проверяйте исходное тело, а не JSON, который вы разобрали и записали заново, и отклоняйте сообщение, время которого отличается от текущего больше чем на пять минут.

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

### Сообщение для проверки {/* #a-message-to-test-against */}

Обе функции выше возвращают true для [сообщения, показанного раньше](#what-a-message-looks-like), если `now` равно `1795262340`, а секрет такой:

```text
whsec_d2F5bG9jay1kb2NzLXNhbXBsZS1zaWduaW5nLXNlY3JldC0zMmIh
```

Ничего настоящего он не подписывает. Измените один символ тела, и обе вернут false.

## Ответы и повторы {/* #answering-and-retries */}

Ответьте любым `2xx` в течение 10 секунд. Всё остальное, как и отсутствие ответа, считается неудачной попыткой. Waylock пробует снова через 5 секунд, 5 минут, 30 минут, 2 часа, 5 часов, 10 часов и 10 часов: всего восемь попыток чуть больше чем за 27 часов. Если ответить `410 Gone`, Waylock выключит адрес сразу.

Адрес, на который сообщения не доходят пять дней, Waylock выключает. В его строке написано **Выключено Waylock**; исправьте адрес и нажмите **Включить снова**.

В разделе **Журнал отправки** у каждого адреса видны все сообщения, ответ, номер попытки и время следующей. Кнопка **Отправить ещё раз** повторяет сообщение с тем же `webhook-id`.

## Как заменить секрет {/* #replacing-the-secret */}

Нажмите **Заменить секрет**. Следующие 24 часа в каждом сообщении будет две подписи, по одной от каждого секрета, чтобы ваша система успела перейти и не потеряла ни одного сообщения. После этого подписывает только новый секрет.

## Как поставить адрес на паузу или удалить {/* #pausing-or-removing-an-address */}

- **Поставить на паузу** останавливает адрес. Пока это так, ничего не отправляется и не копится в очереди. После кнопки **Включить снова** отправляются новые события, начиная с этого момента.
- **Удалить** и ещё одно нажатие удаляют адрес. На него больше ничего не отправляется.

В тарифе Бесплатный одновременно может быть 3 адреса вебхуков, в Pro 20, в Семейном 40.
