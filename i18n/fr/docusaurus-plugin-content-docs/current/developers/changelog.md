---
id: changelog
title: "Journal des changements de Waylock pour les développeurs"
description: "Les changements datés de l’API de Waylock, de l’adresse MCP, des webhooks signés et de la connexion en deux étapes, du plus récent au plus ancien."
sidebar_label: Journal des changements
sidebar_position: 7
slug: /developers/changelog
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Journal des changements pour les développeurs

<GuideByline path="/guide/developers/changelog/" />

Ce qui change dans ce que les applications extérieures peuvent atteindre dans Waylock, du plus récent au plus ancien. Le [document OpenAPI](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json) décrit toujours l’API telle qu’elle tourne maintenant.

## 21 novembre 2026 {/* #21-november-2026 */}

La première version, `v1`, a été mise en service.

- **API** à l’adresse `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1` : lieux enregistrés, plans d’itinéraire, arrêts et demandes d’arrêt à lire, modifier et supprimer ; Famille et Formule et utilisation à lire. [L’API](./api.md)
- **Clés d’accès** (`wl_pat_…`) avec des cases Lire, Modifier et Supprimer par partie. Une clé qui peut modifier quelque chose a toujours une date de fin. [Clés d’accès](./access-keys.md)
- **MCP** à l’adresse `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp` pour Claude, ChatGPT, Claude Code et Cursor. La suppression demandée par un assistant attend votre accord pendant 10 minutes. [Assistants](./assistants.md)
- **Webhooks** pour 14 événements, plus `webhook.test`, signés selon Standard Webhooks. [Webhooks](./webhooks.md)
- **Connexion en deux étapes** sur le site web et dans l’application Android, avec dix codes de récupération et, si vous le choisissez, un navigateur ou un téléphone mémorisé sept jours. [Connexion en deux étapes](./two-step-sign-in.md)
- Pas de flux de calendrier : les plans d’itinéraire n’ont pas de date.
