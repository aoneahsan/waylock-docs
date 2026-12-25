---
id: api
title: "API Waylock"
description: "REST API Waylock: базовый адрес, заголовок Authorization, формат ответа, ошибки, страницы с курсором, лимиты запросов и каждый ресурс с примером curl."
sidebar_label: API
sidebar_position: 3
slug: /developers/api
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# API Waylock

<GuideByline path="/guide/developers/api/" />

**API Waylock — это JSON REST API для ваших собственных мест, планов маршрутов, остановок и запросов остановок в поездке.** К каждому запросу прилагается [ключ доступа](./access-keys.md), и все они идут на один базовый адрес:

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1
```

[Документ OpenAPI](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json) описывает каждый адрес и каждое поле и собирается из того же списка полей, с которым работает API. Ключ для него не нужен, есть и [копия в Markdown](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.md). Примеры ниже сначала задают две переменные оболочки:

```bash
export WAYLOCK_API="https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1"
export WAYLOCK_KEY="wl_pat_…"   # from Other apps → Access keys
```

## Подпись запросов {/* #signing-requests */}

Отправляйте ключ как bearer-токен:

```bash
curl "$WAYLOCK_API/routes" -H "Authorization: Bearer $WAYLOCK_KEY"
```

Запрос действует от вашего имени. Он видит те же записи, что и вы в Waylock, в тех частях, которые отмечены у ключа, и ничего чужого. API принимает и токен входа подключённого вами ассистента, хотя обычно ассистенты приходят через [MCP](./assistants.md).

Тело запроса — JSON с заголовком `Content-Type: application/json`, до 64 KB. Поле, которого нет в описании ресурса, отклоняется, а не пропускается молча.

## Что приходит в ответ {/* #what-comes-back */}

Одна запись приходит внутри `data`:

```json
{ "data": { "id": "9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70", "label": "Depot gate B", "source": "manual" } }
```

Список приходит страницей, вместе с `meta`:

```json
{ "data": [ { "id": "…" }, { "id": "…" } ], "meta": { "next_cursor": "eyJyIjoi…", "limit": 20 } }
```

Создание отвечает `201` и новой записью. Удаление отвечает `204` без тела или `202`, если о нём попросил ассистент (см. [Удаление](#deleting)).

## Ошибки {/* #errors */}

Все ошибки устроены одинаково. `message` — это фраза, которую можно показать человеку; `correlation_id` укажите, когда пишете нам.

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

| Статус | `code` | Когда |
|---|---|---|
| 400 | `invalid_request` | Поля не хватает, оно не разрешено или неверного вида (`details.issues` перечисляет каждое), тело не является JSON, связанная запись не ваша или срок курсора истёк |
| 401 | `invalid_token` | Ключа нет, он неверный, закончился или удалён |
| 403 | `scope_required` | У ключа нет нужной отметки. Какая нужна, сказано в `details.scope` |
| 404 | `not_found` | В вашем аккаунте нет ничего с таким идентификатором, в том числе если он чужой или записан с ошибкой |
| 405 | `method_not_allowed` | Адрес есть, но не для этого метода, например `POST` на `/households` |
| 409 | `conflict` | Изменению помешало правило поездки, например новая остановка в завершённом плане. Какое именно, сказано в `message` |
| 413 | `payload_too_large` | Тело больше 64 KB |
| 429 | `rate_limited` | Слишком много запросов. Подождите столько секунд, сколько указано в `Retry-After` |
| 500 | `internal` | Что-то сломалось на нашей стороне |

## Страницы результатов {/* #pages-of-results */}

Список возвращает 20 записей, если не попросить от 1 до 50 через `limit`. Когда есть ещё, в `meta.next_cursor` лежит курсор; отправьте его обратно как `cursor` с тем же запросом. Если там `null`, вы получили всё.

```bash
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50&cursor=eyJyIjoi…" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
```

Курсор действует 15 минут и только для того запроса, который его создал. После этого начните снова без него. Для каждого списка ниже указаны порядки сортировки в `sort` и фильтры в виде `field.eq=value`.

## Лимиты запросов {/* #rate-limits */}

- **120 запросов в минуту** на каждый ключ или ассистента.
- **Запросы в день** на вас, по всем ключам и ассистентам вместе: 5 000 в тарифе Бесплатный, 50 000 в Pro, 100 000 в Семейном. День начинается заново в полночь по UTC.

В ответах есть `RateLimit-Limit`, `RateLimit-Remaining` и `RateLimit-Reset` (сколько секунд осталось до обновления более жёсткого из двух лимитов). К ответу `429` добавляется `Retry-After`. Отклонённые запросы тоже считаются, поэтому, если повторять их без паузы, отказы не прекратятся.

## Удаление {/* #deleting */}

Если у ключа отмечено **Удалять**, запрос `DELETE` удаляет запись сразу и отвечает `204`.

Когда удалить просит ассистент, сразу ничего не удаляется. API отвечает `202`:

```json
{
  "data": {
    "status": "pending_confirmation",
    "confirm_url": "https://waylock.aoneahsan.com/developers/confirm/2d7c9e14-5a3b-4f86-8e0d-b1c4a7f3e952",
    "expires_at": "2026-11-21T10:22:00.000Z"
  }
}
```

Человек открывает ссылку, видит, что просят удалить, и нажимает **Удалить** или **Оставить**. Через 10 минут запрос заканчивается, и ничего не удаляется. Подробнее в руководстве [«Ассистенты»](./assistants.md#deletes-wait-for-your-yes).

## Точки на карте {/* #locations */}

`origin`, `destination`, `place_snapshot` остановки и `chosen_place` запроса — это точки в том же виде, в каком их хранит приложение: место Google или ваша собственная метка.

```json
{ "kind": "google_place", "placeId": "ChIJdd4hrwug2EcRmSrV3Vo6llI", "userLabel": "Depot" }
{ "kind": "manual", "lat": 51.5072, "lng": -0.1276, "userLabel": "Back gate" }
```

`userLabel` необязателен. Точки приходят через API, потому что это ваши собственные записи; в [вебхуках](./webhooks.md) они не передаются никогда.

## Сохранённые места {/* #saved-places */}

Названия и метки, которые вы сохранили, сначала новые. `kind` всегда `custom`, то есть место, сохранённое вами. `source` равен `manual` для метки (отправьте `latitude` и `longitude`) или `google_place` (отправьте `place_id`).

- **Адреса:** `GET /places` · `POST /places` · `GET`, `PATCH`, `DELETE /places/{id}`
- **Сортировка:** `-created_at` (по умолчанию), `created_at`
- **Поля:** `id`, `kind`, `label`, `source`, `place_id`, `latitude`, `longitude`, `created_at`, `updated_at`
- **Вы отправляете:** `label` (до 120 символов) и `source`, оба обязательны; `place_id`, `latitude`, `longitude`

```bash
curl -X POST "$WAYLOCK_API/places" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"label": "Depot gate B", "source": "manual", "latitude": 53.4794, "longitude": -2.2453}'
```

## Планы маршрутов {/* #route-plans */}

Рейсы с доставками, поездки и простые маршруты, сначала новые. `kind` равен `simple`, `delivery` или `trip`, и у плана он не меняется. `status` движется в одну сторону: `draft` → `active` (начат) → `completed` (завершён), и любой из них → `archived`. Новый план начинается как `draft` или `active`. Начальная и конечная точки меняются, только пока план остаётся черновиком. В `settings` лежат настройки плана в том виде, в каком их сохранило приложение; прежде чем записывать свои, прочитайте план, созданный в приложении. `optimisation_version` показывает, сколько раз оптимизировали порядок.

- **Адреса:** `GET /routes` · `POST /routes` · `GET`, `PATCH`, `DELETE /routes/{id}`
- **Фильтр:** `status.eq`
- **Сортировка:** `-created_at` (по умолчанию), `created_at`
- **Поля:** `id`, `kind`, `status`, `origin`, `destination`, `settings`, `optimisation_version`, `created_at`, `updated_at`
- **Вы отправляете:** `kind` и `origin`, оба обязательны; `status`, `destination` (не указывайте, если рейс заканчивается на последней остановке), `settings`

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

`settings` выше опущены. Они есть у каждого плана, в собственном формате приложения.

Завершить рейс:

```bash
curl -X PATCH "$WAYLOCK_API/routes/6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

## Остановки {/* #stops */}

Остановки в ваших планах. `seq` — номер остановки в плане, начиная с 0, его задаёт Waylock. Новая остановка встаёт в конец черновика или начатого плана со статусом `pending`; в плане их не больше 100. В `constraints` лежат закреплённые места и временные окна в том виде, в каком их сохранило приложение. Итог записывается один раз: `pending` меняется на `delivered`, `failed` или `skipped`, а `completed_at` хранит время. Остановка с итогом окончательна: её нельзя изменить, передвинуть или удалить. Остановка остаётся в своём плане; чтобы перенести её, удалите её и добавьте в другой план. Если удалить остановку без итога, номера сдвинутся и пропуска не останется.

- **Адреса:** `GET /stops` · `POST /stops` · `GET`, `PATCH`, `DELETE /stops/{id}`
- **Фильтр:** `plan_id.eq`
- **Сортировка:** `seq`, `-seq`, `created_at`, `-created_at`
- **Поля:** `id`, `plan_id`, `seq`, `place_snapshot`, `constraints`, `status`, `completed_at`, `created_at`, `updated_at`
- **Вы отправляете:** `plan_id` и `place_snapshot`, оба обязательны; `constraints`; `status`, чтобы записать итог

Добавить адрес в конец рейса:

```bash
curl -X POST "$WAYLOCK_API/stops" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24", "place_snapshot": {"kind": "manual", "lat": 53.4668, "lng": -2.3197, "userLabel": "Unit 4, Trafford Park"}}'
```

Отметить доставку:

```bash
curl -X PATCH "$WAYLOCK_API/stops/c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "delivered"}'
```

## Запросы остановок в поездке {/* #trip-stop-requests */}

Что вы просили найти по пути, например заправку на отрезке от 50 до 60 km, сначала старые. `anchor` говорит, откуда считается диапазон: `origin` — от начала поездки, `previous_stop` — от предыдущей остановки. `chosen_place` — место, выбранное по запросу, когда оно уже есть.

- **Адреса:** `GET /trip_requests` · `POST /trip_requests` · `GET`, `PATCH`, `DELETE /trip_requests/{id}`
- **Фильтр:** `plan_id.eq`
- **Сортировка:** `created_at` (по умолчанию), `-created_at`
- **Поля:** `id`, `plan_id`, `seq`, `query`, `range_start_meters`, `range_end_meters`, `anchor`, `chosen_place`, `created_at`, `updated_at`
- **Вы отправляете:** `plan_id`, `seq` (от 0 до 99), `query` (до 120 символов), `range_start_meters`, `range_end_meters` и `anchor`, все обязательны; `chosen_place`

```bash
curl -X POST "$WAYLOCK_API/trip_requests" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "b85d2c6f-1e4a-4b37-9c08-7f3e2a1d6b59", "seq": 0, "query": "fuel", "range_start_meters": 50000, "range_end_meters": 60000, "anchor": "origin"}'
```

## Семья, только чтение {/* #family-read-only */}

Семья касается и других людей, поэтому снаружи Waylock её можно только читать, что бы ни говорил ключ: `POST`, `PATCH` или `DELETE` получают ответ `405`. Для обоих адресов нужна отметка **Семья** (`family:read`).

| Адрес | Что в нём |
|---|---|
| `GET /households`, `GET /households/{id}` | Название вашей семьи `name`, число мест `seat_limit` и ваша роль `role`: `owner` или `member`. Кто ещё в ней состоит, не сообщается никогда |
| `GET /household_memberships`, `GET /household_memberships/{id}` | Ваше собственное место в семье: `household_id`, `role`, `accepted_at` |

```bash
curl "$WAYLOCK_API/households" -H "Authorization: Bearer $WAYLOCK_KEY"
```

## Тариф и расход, только чтение {/* #plan-and-usage-read-only */}

Для обоих нужна отметка **Тариф и расход** (`usage:read`), и на всё, кроме `GET`, они отвечают `405`.

| Адрес | Что в нём |
|---|---|
| `GET /plan`, `GET /plan/{id}` | Ваш тариф: `plan_code` (`free`, `pro`, `family` или другой код), `plan_name`, `source` (`play`, `polar`, `admin` или `referral`), ваш уровень ИИ `ai_level` (`spark`, `pulse` или `surge`), `starts_at`, `ends_at` |
| `GET /usage`, `GET /usage/{id}` | Ваш расход: день или месяц по UTC в `period`, что считалось, в `kind` (например `route_requests` или `ai_calls`), и сколько уже набралось, в `count` |
| `GET /token` | Что за ключ в этом запросе и какие у него права. Отметка не нужна ([пример](./access-keys.md#checking-what-a-key-can-do)) |

```bash
curl "$WAYLOCK_API/usage" -H "Authorization: Bearer $WAYLOCK_KEY"
```

Платежей, токенов покупок и сведений о подписке Polar здесь не бывает никогда.
