---
id: index
title: "Waylock pour les développeurs"
description: "Ce qu’un script, un assistant comme Claude ou ChatGPT, ou votre serveur peut atteindre dans votre compte Waylock, les trois accès et ce que permet chacun."
sidebar_label: Vue d’ensemble
sidebar_position: 1
slug: /developers
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Waylock pour les développeurs

<GuideByline path="/guide/developers/" />

**Vos lieux enregistrés, vos plans d’itinéraire, vos arrêts et vos demandes d’arrêt peuvent être lus et modifiés depuis l’extérieur de Waylock, par des outils que vous reliez vous-même.** Un tableur au dépôt avec une clé d’accès, un assistant comme Claude qui prépare vos itinéraires, ou votre système de répartition prévenu à l’instant où un arrêt est marqué Livré. Vous configurez chacun dans **Autres applications** : sur le site web, sous [Compte → Autres applications](https://waylock.aoneahsan.com/account/apps), ou dans l’application Android, sous **Réglages → Autres applications**. Les deux montrent la même liste : ce que vous retirez d’un côté disparaît des deux.

Chaque clé, assistant ou webhook agit en votre nom et n’atteint que vos propres données, et seulement les parties que vous cochez pour lui.

## Trois accès {/* #three-ways-in */}

| Accès | À quoi il sert | À lire |
|---|---|---|
| Une clé d’accès et l’API | Un tableur, un script ou un outil de répartition liste vos plans d’itinéraire, ajoute des arrêts à une tournée en brouillon ou lit les compteurs du jour | [Clés d’accès](./access-keys.md), [L’API](./api.md) |
| Un assistant | Demandez à Claude, ChatGPT, Claude Code ou Cursor « ajoute ces six livraisons à la tournée de mardi » ou « quels arrêts ont échoué aujourd’hui ? » | [Assistants](./assistants.md) |
| Les webhooks | Waylock envoie un message signé à votre serveur quand quelque chose se passe, comme un itinéraire commencé ou un arrêt ignoré | [Webhooks](./webhooks.md) |

Il n’existe pas de flux de calendrier. Les plans d’itinéraire Waylock n’ont pas de date : il n’y a donc rien à mettre dans un calendrier.

## Ce qu’une application extérieure peut atteindre {/* #what-an-outside-app-can-reach */}

| Partie | Ce qu’elle contient | Depuis l’extérieur |
|---|---|---|
| Lieux enregistrés | Les noms et les repères que vous avez enregistrés | Lire, modifier, supprimer |
| Plans d’itinéraire | Tournées de livraison, trajets et itinéraires simples, avec leurs réglages | Lire, modifier, supprimer |
| Arrêts | Les arrêts de vos plans d’itinéraire, les positions gardées, les créneaux horaires et les résultats | Lire, modifier, supprimer |
| Demandes d’arrêt des trajets | Les arrêts demandés le long d’un trajet, comme du carburant entre 50 et 60 km | Lire, modifier, supprimer |
| Famille | Votre foyer, ses places et la vôtre | Lecture seule |
| Formule et utilisation | Votre formule, votre niveau d’IA et les compteurs du jour | Lecture seule |

Supprimer est une case à part, désactivée tant que vous ne la choisissez pas. Quand un assistant supprime quelque chose, il ne fait que préparer la suppression ; vous la confirmez dans Waylock dans les 10 minutes, sinon rien ne part.

Famille et Formule et utilisation sont en lecture seule, quoi que dise une clé : un `POST`, un `PATCH` ou un `DELETE` y répond `405`. Rien depuis l’extérieur ne peut inviter quelqu’un, retirer un membre, changer les places ni toucher à un paiement. La lecture d’un foyer ne nomme jamais ses autres membres.

## Ce qu’une application extérieure ne peut jamais atteindre {/* #what-an-outside-app-can-never-reach */}

- Votre connexion Google, vos codes à six chiffres et vos codes de récupération.
- Vos clés, les secrets de webhook et votre propre clé d’IA.
- Les paiements, les cartes ou quoi que ce soit sur un achat.
- Les plans d’itinéraire des autres, même ceux de votre Famille.
- Une trace GPS. Waylock n’en garde pas : vos passages n’existent que dans vos propres plans d’itinéraire et vos résultats d’arrêt.
- Les détails de colis d’un arrêt. Le serveur de Waylock n’en garde aucun.
- Admin, ou le compte de quelqu’un d’autre.

Aucune adresse de l’API n’y mène, quelles que soient les cases cochées pour une clé.

## Les adresses {/* #the-addresses */}

| À quoi cela sert | Adresse |
|---|---|
| Base de l’API | `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1` |
| Document OpenAPI | [`…/api/v1/openapi.json`](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json), aussi en [Markdown](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.md). Aucune clé nécessaire |
| MCP, pour les assistants | `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp` |
| Confirmer la suppression demandée par un assistant | `https://waylock.aoneahsan.com/developers/confirm/<id>` |

Ces adresses se trouvent sur le projet Supabase de Waylock, c’est pourquoi elles ne portent pas le nom `waylock.aoneahsan.com`.

## Les limites de chaque formule {/* #limits-on-each-plan */}

| Limite | Gratuit | Pro | Famille |
|---|---|---|---|
| Clés d’accès à la fois | 5 | 25 | 50 |
| Requêtes d’API et d’assistant par jour | 5 000 | 50 000 | 100 000 |
| Adresses de webhook à la fois | 3 | 20 | 40 |
| Assistants connectés à la fois | 3 | 10 | 25 |

Les requêtes par jour additionnent toutes vos clés et tous vos assistants, et la journée recommence à minuit UTC. Chaque clé ou assistant est aussi limité à 120 requêtes par minute : un script qui s’emballe s’arrête donc vite. Autres applications montre où vous en êtes sous **Ce que votre formule permet**. Pour plus de place, voyez les [formules](https://waylock.aoneahsan.com/plans).

## Connexion en deux étapes {/* #two-step-sign-in */}

Les clés, les secrets de signature et les assistants connectés méritent d’être protégés. La [connexion en deux étapes](./two-step-sign-in.md) ajoute un code à six chiffres de votre téléphone après Google, et réafficher une clé enregistrée en demande toujours un nouveau.

## Où en sont les choses {/* #where-things-stand */}

L’API, l’adresse MCP, les webhooks et la connexion en deux étapes sont en service depuis le 21 novembre 2026. Waylock pour Android est lui aussi ouvert à tous (voir [l’état de la version](../release-status.md)) : vous pouvez donc utiliser Autres applications sur le site web ou dans l’application. Les changements de cette partie sont listés dans le [journal des changements](./changelog.md).
