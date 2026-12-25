---
id: api
title: A API do Waylock
description: "A API REST do Waylock: a URL base, o cabeçalho Authorization, o formato das respostas, erros, páginas, limites de uso e cada recurso com um exemplo em curl."
sidebar_label: A API
sidebar_position: 3
slug: /developers/api
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# A API do Waylock

<GuideByline path="/guide/developers/api/" />

**A API do Waylock é uma API REST em JSON sobre os seus próprios lugares, planos de rota, paradas e pedidos de parada da viagem.** Cada requisição leva uma [chave de acesso](./access-keys.md) e vai para uma só URL base:

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1
```

O [documento OpenAPI](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json) descreve cada endereço e campo, e é gerado da mesma lista de campos que a API serve. Ele não precisa de chave, e também existe uma [cópia em Markdown](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.md). Os exemplos abaixo definem antes duas variáveis do shell:

```bash
export WAYLOCK_API="https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1"
export WAYLOCK_KEY="wl_pat_…"   # from Other apps → Access keys
```

## Autenticar requisições {/* #signing-requests */}

Envie a chave como um bearer token:

```bash
curl "$WAYLOCK_API/routes" -H "Authorization: Bearer $WAYLOCK_KEY"
```

Uma requisição age em seu nome. Ela vê as linhas que você vê no Waylock, nas partes que a chave tem marcadas, e nada de outra pessoa. A API também aceita o token de login de um assistente que você conectou, embora os assistentes normalmente entrem pelo [MCP](./assistants.md).

Os corpos são JSON com `Content-Type: application/json`, de até 64 KB. Um campo que o recurso não lista é recusado, nunca ignorado.

## O que volta {/* #what-comes-back */}

Um registro volta dentro de `data`:

```json
{ "data": { "id": "9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70", "label": "Depot gate B", "source": "manual" } }
```

Uma lista volta como uma página, com `meta`:

```json
{ "data": [ { "id": "…" }, { "id": "…" } ], "meta": { "next_cursor": "eyJyIjoi…", "limit": 20 } }
```

Uma criação responde `201` com o novo registro. Uma exclusão responde `204` sem corpo, ou `202` quando foi um assistente que pediu (veja [Excluir](#deleting)).

## Erros {/* #errors */}

Todo erro tem o mesmo formato. `message` é uma frase que você pode mostrar a uma pessoa; cite o `correlation_id` quando escrever para nós.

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

| Status | `code` | Quando |
|---|---|---|
| 400 | `invalid_request` | Um campo está faltando, não é permitido ou tem o formato errado (`details.issues` lista cada um), o corpo não é JSON, um registro vinculado não é seu ou um cursor expirou |
| 401 | `invalid_token` | Sem chave, ou com uma chave errada, terminada ou removida |
| 403 | `scope_required` | A chave não tem isso marcado. `details.scope` diz qual marcação falta |
| 404 | `not_found` | Nada com esse ID na sua conta, inclusive o ID de outra pessoa e um ID malformado |
| 405 | `method_not_allowed` | O endereço existe, mas não para este método, como um `POST` em `/households` |
| 409 | `conflict` | Uma regra de viagem recusou a mudança, como uma nova parada num plano de rota terminado. `message` diz qual |
| 413 | `payload_too_large` | O corpo passa de 64 KB |
| 429 | `rate_limited` | Requisições demais. Espere `Retry-After` segundos |
| 500 | `internal` | Algo deu errado do nosso lado |

## Páginas de resultados {/* #pages-of-results */}

As listas devolvem 20 registros, a menos que você peça entre 1 e 50 com `limit`. Quando há mais, `meta.next_cursor` traz um cursor; envie-o de volta como `cursor` com a mesma consulta. Quando ele é `null`, você já tem todos.

```bash
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50&cursor=eyJyIjoi…" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
```

Um cursor dura 15 minutos e só funciona para a consulta que o criou. Depois disso, recomece sem ele. Cada lista abaixo informa suas ordenações em `sort` e seus filtros como `field.eq=value`.

## Limites de uso {/* #rate-limits */}

- **120 requisições por minuto** para cada chave ou assistente.
- **Requisições por dia** para você, somando todas as chaves e assistentes: 5.000 no Grátis, 50.000 no Pro, 100.000 no Família. O dia recomeça à meia-noite UTC.

As respostas trazem `RateLimit-Limit`, `RateLimit-Remaining` e `RateLimit-Reset` (segundos até que o mais apertado dos dois limites recomece). Um `429` acrescenta `Retry-After`. Requisições recusadas também contam, então um laço de tentativas muito rápido mantém a recusa.

## Excluir {/* #deleting */}

Com uma chave que tem **Excluir** marcado, um `DELETE` remove o registro na hora e responde `204`.

Quando um assistente pede para excluir algo, nada é excluído de imediato. A API responde `202`:

```json
{
  "data": {
    "status": "pending_confirmation",
    "confirm_url": "https://waylock.aoneahsan.com/developers/confirm/2d7c9e14-5a3b-4f86-8e0d-b1c4a7f3e952",
    "expires_at": "2026-11-21T10:22:00.000Z"
  }
}
```

A pessoa abre o link, vê o que ele pediu para excluir e escolhe **Excluir** ou **Manter**. Depois de 10 minutos, o pedido termina e nada é excluído. Mais em [Assistentes](./assistants.md#deletes-wait-for-your-yes).

## Localizações {/* #locations */}

`origin`, `destination`, o `place_snapshot` de uma parada e o `chosen_place` de um pedido da viagem são localizações no formato do próprio app: um lugar do Google ou um pino seu.

```json
{ "kind": "google_place", "placeId": "ChIJdd4hrwug2EcRmSrV3Vo6llI", "userLabel": "Depot" }
{ "kind": "manual", "lat": 51.5072, "lng": -0.1276, "userLabel": "Back gate" }
```

`userLabel` é opcional. As localizações voltam pela API porque são registros seus; elas nunca vão num [webhook](./webhooks.md).

## Lugares salvos {/* #saved-places */}

Os nomes e pinos que você salvou, dos mais novos aos mais antigos. `kind` é sempre `custom`, um lugar que você mesmo salvou. `source` é `manual` para um pino (envie `latitude` e `longitude`) ou `google_place` (envie `place_id`).

- **Endereços:** `GET /places` · `POST /places` · `GET`, `PATCH`, `DELETE /places/{id}`
- **Ordenação:** `-created_at` (padrão), `created_at`
- **Campos:** `id`, `kind`, `label`, `source`, `place_id`, `latitude`, `longitude`, `created_at`, `updated_at`
- **Você envia:** `label` (até 120 caracteres) e `source`, os dois obrigatórios; `place_id`, `latitude`, `longitude`

```bash
curl -X POST "$WAYLOCK_API/places" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"label": "Depot gate B", "source": "manual", "latitude": 53.4794, "longitude": -2.2453}'
```

## Planos de rota {/* #route-plans */}

Entregas, viagens e rotas simples, dos mais novos aos mais antigos. `kind` é `simple`, `delivery` ou `trip`, e um plano de rota mantém o seu tipo. `status` só anda num sentido: `draft` → `active` (iniciado) → `completed` (terminado), e qualquer um deles → `archived`. Um novo plano de rota começa como `draft` ou `active`. Os pontos de partida e de chegada só mudam enquanto ele é um rascunho. `settings` guarda os ajustes do plano de rota como o app os salvou; leia um que você fez no app antes de escrever outro. `optimisation_version` conta quantas vezes a ordem foi otimizada.

- **Endereços:** `GET /routes` · `POST /routes` · `GET`, `PATCH`, `DELETE /routes/{id}`
- **Filtro:** `status.eq`
- **Ordenação:** `-created_at` (padrão), `created_at`
- **Campos:** `id`, `kind`, `status`, `origin`, `destination`, `settings`, `optimisation_version`, `created_at`, `updated_at`
- **Você envia:** `kind` e `origin`, os dois obrigatórios; `status`, `destination` (omita quando a rodada termina na última parada), `settings`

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

`settings` foi omitido acima. Todo plano de rota o traz, no formato do próprio app.

Terminar uma rodada:

```bash
curl -X PATCH "$WAYLOCK_API/routes/6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

## Paradas {/* #stops */}

As paradas dos seus planos de rota. `seq` é o número da parada no plano de rota, a partir de 0, definido pelo Waylock. Uma nova parada entra no fim de um plano de rota em rascunho ou iniciado, como `pending`; um plano de rota tem no máximo 100. `constraints` guarda as posições mantidas e as janelas de horário como o app as salvou. Um resultado é definido uma vez, de `pending` para `delivered`, `failed` ou `skipped`, e `completed_at` registra quando. Uma parada com resultado é definitiva: não pode ser alterada, movida nem excluída. Uma parada fica no plano de rota dela; para mudá-la de lugar, exclua e adicione ao outro. Excluir uma parada pendente fecha o espaço na numeração.

- **Endereços:** `GET /stops` · `POST /stops` · `GET`, `PATCH`, `DELETE /stops/{id}`
- **Filtro:** `plan_id.eq`
- **Ordenação:** `seq`, `-seq`, `created_at`, `-created_at`
- **Campos:** `id`, `plan_id`, `seq`, `place_snapshot`, `constraints`, `status`, `completed_at`, `created_at`, `updated_at`
- **Você envia:** `plan_id` e `place_snapshot`, os dois obrigatórios; `constraints`; `status` para definir o resultado

Adicionar uma entrega ao fim de uma rodada:

```bash
curl -X POST "$WAYLOCK_API/stops" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24", "place_snapshot": {"kind": "manual", "lat": 53.4668, "lng": -2.3197, "userLabel": "Unit 4, Trafford Park"}}'
```

Marcar como entregue:

```bash
curl -X PATCH "$WAYLOCK_API/stops/c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "delivered"}'
```

## Pedidos de parada da viagem {/* #trip-stop-requests */}

Paradas que você pediu ao longo de uma viagem, como combustível a uma distância entre 50 e 60 km, dos mais antigos aos mais novos. `anchor` diz de onde a faixa é medida: `origin`, o começo da viagem, ou `previous_stop`. `chosen_place` é o lugar escolhido para o pedido, quando houver um.

- **Endereços:** `GET /trip_requests` · `POST /trip_requests` · `GET`, `PATCH`, `DELETE /trip_requests/{id}`
- **Filtro:** `plan_id.eq`
- **Ordenação:** `created_at` (padrão), `-created_at`
- **Campos:** `id`, `plan_id`, `seq`, `query`, `range_start_meters`, `range_end_meters`, `anchor`, `chosen_place`, `created_at`, `updated_at`
- **Você envia:** `plan_id`, `seq` (0 a 99), `query` (até 120 caracteres), `range_start_meters`, `range_end_meters` e `anchor`, todos obrigatórios; `chosen_place`

```bash
curl -X POST "$WAYLOCK_API/trip_requests" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "b85d2c6f-1e4a-4b37-9c08-7f3e2a1d6b59", "seq": 0, "query": "fuel", "range_start_meters": 50000, "range_end_meters": 60000, "anchor": "origin"}'
```

## Família, só leitura {/* #family-read-only */}

Um grupo da família envolve outras pessoas, então é só leitura fora do Waylock, não importa o que a chave diga: um `POST`, `PATCH` ou `DELETE` responde `405`. Os dois precisam da marcação **Família** (`family:read`).

| Endereço | O que contém |
|---|---|
| `GET /households`, `GET /households/{id}` | O `name` do seu grupo da família, o `seat_limit` dele e o seu `role` nele: `owner` ou `member`. Nunca quem mais está nele |
| `GET /household_memberships`, `GET /household_memberships/{id}` | O seu próprio lugar num grupo da família: `household_id`, `role`, `accepted_at` |

```bash
curl "$WAYLOCK_API/households" -H "Authorization: Bearer $WAYLOCK_KEY"
```

## Plano e uso, só leitura {/* #plan-and-usage-read-only */}

Os dois precisam da marcação **Plano e uso** (`usage:read`), e os dois respondem `405` a tudo que não seja `GET`.

| Endereço | O que contém |
|---|---|
| `GET /plan`, `GET /plan/{id}` | Seu plano: `plan_code` (`free`, `pro`, `family` ou outro código), `plan_name`, `source` (`play`, `polar`, `admin` ou `referral`), seu `ai_level` (`spark`, `pulse` ou `surge`), `starts_at`, `ends_at` |
| `GET /usage`, `GET /usage/{id}` | Seus números: o dia ou o mês em UTC em `period`, o que foi contado em `kind` (como `route_requests` ou `ai_calls`) e o `count` até agora |
| `GET /token` | O que é a chave desta requisição e quais escopos ela tem. Não precisa de marcação ([exemplo](./access-keys.md#checking-what-a-key-can-do)) |

```bash
curl "$WAYLOCK_API/usage" -H "Authorization: Bearer $WAYLOCK_KEY"
```

Pagamentos, tokens de compra e detalhes da assinatura na Polar nunca aparecem aqui.
