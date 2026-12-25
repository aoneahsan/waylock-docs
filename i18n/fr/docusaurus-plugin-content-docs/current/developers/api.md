---
id: api
title: "L’API de Waylock"
description: "L’API REST de Waylock : adresse de base, en-tête Authorization, réponses, erreurs, pages par curseur, limites de débit, et un exemple curl par ressource."
sidebar_label: L’API
sidebar_position: 3
slug: /developers/api
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# L’API de Waylock

<GuideByline path="/guide/developers/api/" />

**L’API de Waylock est une API REST en JSON sur vos propres lieux, plans d’itinéraire, arrêts et demandes d’arrêt.** Chaque requête porte une [clé d’accès](./access-keys.md) et part vers une seule adresse de base :

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1
```

Le [document OpenAPI](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json) décrit chaque adresse et chaque champ, et il est construit à partir de la liste de champs que l’API sert elle-même. Il ne demande aucune clé, et il en existe aussi une [copie en Markdown](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.md). Les exemples ci-dessous commencent par définir deux variables dans le terminal :

```bash
export WAYLOCK_API="https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1"
export WAYLOCK_KEY="wl_pat_…"   # from Other apps → Access keys
```

## Authentifier les requêtes {/* #signing-requests */}

Envoyez la clé comme jeton bearer :

```bash
curl "$WAYLOCK_API/routes" -H "Authorization: Bearer $WAYLOCK_KEY"
```

Une requête agit en votre nom. Elle voit les lignes que vous voyez dans Waylock, dans les parties cochées pour la clé, et rien de ce qui appartient à quelqu’un d’autre. L’API accepte aussi le jeton de connexion d’un assistant que vous avez connecté, même si les assistants passent d’habitude par [MCP](./assistants.md).

Les corps sont en JSON avec `Content-Type: application/json`, jusqu’à 64 Ko. Un champ que la ressource ne liste pas est refusé, jamais ignoré.

## Ce qui revient {/* #what-comes-back */}

Un élément seul revient dans `data` :

```json
{ "data": { "id": "9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70", "label": "Depot gate B", "source": "manual" } }
```

Une liste revient sous forme de page, avec `meta` :

```json
{ "data": [ { "id": "…" }, { "id": "…" } ], "meta": { "next_cursor": "eyJyIjoi…", "limit": 20 } }
```

Une création répond `201` avec le nouvel élément. Une suppression répond `204` sans corps, ou `202` quand c’est un assistant qui l’a demandée (voir [Supprimer](#deleting)).

## Erreurs {/* #errors */}

Toutes les erreurs ont la même forme. `message` est une phrase que vous pouvez montrer à quelqu’un ; citez `correlation_id` quand vous nous écrivez.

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

| Statut | `code` | Quand |
|---|---|---|
| 400 | `invalid_request` | Un champ manque, n’est pas permis ou n’a pas la bonne forme (`details.issues` les liste tous), le corps n’est pas du JSON, un élément lié n’est pas à vous, ou un curseur a expiré |
| 401 | `invalid_token` | Pas de clé, ou une clé fausse, expirée ou retirée |
| 403 | `scope_required` | La clé n’a pas la case cochée pour cela. `details.scope` nomme celle qu’il faut |
| 404 | `not_found` | Rien avec cet identifiant sur votre compte, y compris l’identifiant de quelqu’un d’autre et un identifiant mal formé |
| 405 | `method_not_allowed` | L’adresse existe, mais pas pour cette méthode, comme un `POST` vers `/households` |
| 409 | `conflict` | Une règle de trajet a refusé le changement, comme un nouvel arrêt sur un plan d’itinéraire terminé. `message` dit laquelle |
| 413 | `payload_too_large` | Le corps dépasse 64 Ko |
| 429 | `rate_limited` | Trop de requêtes. Attendez `Retry-After` secondes |
| 500 | `internal` | Quelque chose s’est mal passé de notre côté |

## Pages de résultats {/* #pages-of-results */}

Les listes renvoient 20 éléments, sauf si vous en demandez entre 1 et 50 avec `limit`. Quand il y en a d’autres, `meta.next_cursor` contient un curseur ; renvoyez-le dans `cursor` avec la même requête. Quand il vaut `null`, vous avez tout.

```bash
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
curl "$WAYLOCK_API/stops?plan_id.eq=6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24&sort=seq&limit=50&cursor=eyJyIjoi…" \
  -H "Authorization: Bearer $WAYLOCK_KEY"
```

Un curseur dure 15 minutes et ne marche que pour la requête qui l’a créé. Ensuite, recommencez sans lui. Chaque liste indique plus bas ses ordres sous `sort` et ses filtres sous la forme `field.eq=value`.

## Limites de débit {/* #rate-limits */}

- **120 requêtes par minute** pour chaque clé ou assistant.
- **Des requêtes par jour** pour vous, toutes clés et tous assistants confondus : 5 000 avec Gratuit, 50 000 avec Pro, 100 000 avec Famille. La journée recommence à minuit UTC.

Les réponses portent `RateLimit-Limit`, `RateLimit-Remaining` et `RateLimit-Reset` (les secondes avant que la plus serrée des deux limites recommence). Un `429` ajoute `Retry-After`. Les requêtes refusées comptent quand même : une boucle de nouveaux essais trop rapide vous garde donc bloqué.

## Supprimer {/* #deleting */}

Avec une clé où **Supprimer** est coché, un `DELETE` retire l’élément tout de suite et répond `204`.

Quand un assistant demande de supprimer quelque chose, rien ne part immédiatement. L’API répond `202` :

```json
{
  "data": {
    "status": "pending_confirmation",
    "confirm_url": "https://waylock.aoneahsan.com/developers/confirm/2d7c9e14-5a3b-4f86-8e0d-b1c4a7f3e952",
    "expires_at": "2026-11-21T10:22:00.000Z"
  }
}
```

La personne ouvre le lien, voit ce qu’il demande de supprimer, et choisit **Supprimer** ou **Garder**. Au bout de 10 minutes, la demande prend fin et rien n’est supprimé. Plus de détails dans [Assistants](./assistants.md#deletes-wait-for-your-yes).

## Positions {/* #locations */}

`origin`, `destination`, le `place_snapshot` d’un arrêt et le `chosen_place` d’une demande d’arrêt sont des positions dans la forme propre à l’application : un lieu Google, ou un de vos repères.

```json
{ "kind": "google_place", "placeId": "ChIJdd4hrwug2EcRmSrV3Vo6llI", "userLabel": "Depot" }
{ "kind": "manual", "lat": 51.5072, "lng": -0.1276, "userLabel": "Back gate" }
```

`userLabel` est facultatif. Les positions reviennent par l’API parce que ce sont vos propres données ; elles ne voyagent jamais dans un [webhook](./webhooks.md).

## Lieux enregistrés {/* #saved-places */}

Les noms et les repères que vous avez enregistrés, du plus récent au plus ancien. `kind` vaut toujours `custom`, un lieu que vous avez enregistré vous-même. `source` vaut `manual` pour un repère (envoyez `latitude` et `longitude`) ou `google_place` (envoyez `place_id`).

- **Adresses :** `GET /places` · `POST /places` · `GET`, `PATCH`, `DELETE /places/{id}`
- **Tri :** `-created_at` (par défaut), `created_at`
- **Champs :** `id`, `kind`, `label`, `source`, `place_id`, `latitude`, `longitude`, `created_at`, `updated_at`
- **Vous envoyez :** `label` (120 caractères au maximum) et `source`, tous deux obligatoires ; `place_id`, `latitude`, `longitude`

```bash
curl -X POST "$WAYLOCK_API/places" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"label": "Depot gate B", "source": "manual", "latitude": 53.4794, "longitude": -2.2453}'
```

## Plans d’itinéraire {/* #route-plans */}

Tournées de livraison, trajets et itinéraires simples, du plus récent au plus ancien. `kind` vaut `simple`, `delivery` ou `trip`, et un plan d’itinéraire garde le sien. `status` n’avance que dans un sens : `draft` → `active` (commencé) → `completed` (terminé), et chacun d’eux → `archived`. Un nouveau plan d’itinéraire commence en `draft` ou en `active`. Les points de départ et d’arrivée ne changent que tant qu’il est en brouillon. `settings` contient ses réglages tels que l’application les a enregistrés ; lisez un plan d’itinéraire créé dans l’application avant d’en écrire un. `optimisation_version` compte combien de fois l’ordre a été optimisé.

- **Adresses :** `GET /routes` · `POST /routes` · `GET`, `PATCH`, `DELETE /routes/{id}`
- **Filtre :** `status.eq`
- **Tri :** `-created_at` (par défaut), `created_at`
- **Champs :** `id`, `kind`, `status`, `origin`, `destination`, `settings`, `optimisation_version`, `created_at`, `updated_at`
- **Vous envoyez :** `kind` et `origin`, tous deux obligatoires ; `status`, `destination` (à omettre quand la tournée finit à son dernier arrêt), `settings`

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

`settings` est omis ci-dessus. Chaque plan d’itinéraire le porte, dans la forme propre à l’application.

Terminer une tournée :

```bash
curl -X PATCH "$WAYLOCK_API/routes/6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "completed"}'
```

## Arrêts {/* #stops */}

Les arrêts de vos plans d’itinéraire. `seq` est le numéro d’un arrêt dans son plan, à partir de 0, fixé par Waylock. Un nouvel arrêt se place à la fin d’un plan d’itinéraire en brouillon ou commencé, en `pending` ; un plan en contient 100 au maximum. `constraints` contient les positions gardées et les créneaux horaires tels que l’application les a enregistrés. Un résultat se note une seule fois, de `pending` à `delivered`, `failed` ou `skipped`, et `completed_at` garde le moment. Un arrêt qui a un résultat est définitif : il ne peut plus changer, bouger ni être supprimé. Un arrêt reste dans son plan d’itinéraire ; pour le déplacer, supprimez-le et ajoutez-le à l’autre. Supprimer un arrêt en attente referme le trou dans les numéros.

- **Adresses :** `GET /stops` · `POST /stops` · `GET`, `PATCH`, `DELETE /stops/{id}`
- **Filtre :** `plan_id.eq`
- **Tri :** `seq`, `-seq`, `created_at`, `-created_at`
- **Champs :** `id`, `plan_id`, `seq`, `place_snapshot`, `constraints`, `status`, `completed_at`, `created_at`, `updated_at`
- **Vous envoyez :** `plan_id` et `place_snapshot`, tous deux obligatoires ; `constraints` ; `status` pour noter le résultat

Ajouter une livraison à la fin d’une tournée :

```bash
curl -X POST "$WAYLOCK_API/stops" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24", "place_snapshot": {"kind": "manual", "lat": 53.4668, "lng": -2.3197, "userLabel": "Unit 4, Trafford Park"}}'
```

La marquer comme livrée :

```bash
curl -X PATCH "$WAYLOCK_API/stops/c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"status": "delivered"}'
```

## Demandes d’arrêt des trajets {/* #trip-stop-requests */}

Les arrêts demandés le long d’un trajet, comme du carburant entre 50 et 60 km, du plus ancien au plus récent. `anchor` dit d’où la plage est mesurée : `origin`, le départ du trajet, ou `previous_stop`. `chosen_place` est le lieu choisi pour la demande, une fois qu’il y en a un.

- **Adresses :** `GET /trip_requests` · `POST /trip_requests` · `GET`, `PATCH`, `DELETE /trip_requests/{id}`
- **Filtre :** `plan_id.eq`
- **Tri :** `created_at` (par défaut), `-created_at`
- **Champs :** `id`, `plan_id`, `seq`, `query`, `range_start_meters`, `range_end_meters`, `anchor`, `chosen_place`, `created_at`, `updated_at`
- **Vous envoyez :** `plan_id`, `seq` (de 0 à 99), `query` (120 caractères au maximum), `range_start_meters`, `range_end_meters` et `anchor`, tous obligatoires ; `chosen_place`

```bash
curl -X POST "$WAYLOCK_API/trip_requests" \
  -H "Authorization: Bearer $WAYLOCK_KEY" -H "Content-Type: application/json" \
  -d '{"plan_id": "b85d2c6f-1e4a-4b37-9c08-7f3e2a1d6b59", "seq": 0, "query": "fuel", "range_start_meters": 50000, "range_end_meters": 60000, "anchor": "origin"}'
```

## Famille, lecture seule {/* #family-read-only */}

Un foyer concerne d’autres personnes : il est donc en lecture seule depuis l’extérieur de Waylock, quoi que dise la clé. Un `POST`, un `PATCH` ou un `DELETE` répond `405`. Les deux adresses demandent la case **Famille** (`family:read`).

| Adresse | Ce qu’elle contient |
|---|---|
| `GET /households`, `GET /households/{id}` | Le `name` de votre foyer, son `seat_limit` et votre `role` : `owner` ou `member`. Jamais qui d’autre en fait partie |
| `GET /household_memberships`, `GET /household_memberships/{id}` | Votre propre place dans un foyer : `household_id`, `role`, `accepted_at` |

```bash
curl "$WAYLOCK_API/households" -H "Authorization: Bearer $WAYLOCK_KEY"
```

## Formule et utilisation, lecture seule {/* #plan-and-usage-read-only */}

Les deux demandent la case **Formule et utilisation** (`usage:read`), et les deux répondent `405` à tout sauf `GET`.

| Adresse | Ce qu’elle contient |
|---|---|
| `GET /plan`, `GET /plan/{id}` | Votre formule : `plan_code` (`free`, `pro`, `family` ou un autre code), `plan_name`, `source` (`play`, `polar`, `admin` ou `referral`), votre `ai_level` (`spark`, `pulse` ou `surge`), `starts_at`, `ends_at` |
| `GET /usage`, `GET /usage/{id}` | Vos compteurs : le jour ou le mois UTC dans `period`, ce qui est compté dans `kind` (comme `route_requests` ou `ai_calls`), et `count` jusqu’ici |
| `GET /token` | Ce qu’est la clé de cette requête et les droits qu’elle porte. Ne demande aucune case ([exemple](./access-keys.md#checking-what-a-key-can-do)) |

```bash
curl "$WAYLOCK_API/usage" -H "Authorization: Bearer $WAYLOCK_KEY"
```

Les paiements, les jetons d’achat et les détails d’abonnement de Polar ne sont jamais ici.
