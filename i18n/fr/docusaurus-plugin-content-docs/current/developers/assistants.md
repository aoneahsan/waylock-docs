---
id: assistants
title: "Connecter Claude ou ChatGPT à Waylock"
description: "Donnez l’adresse MCP de Waylock à un assistant, approuvez ce qu’il peut faire, confirmez ses suppressions et déconnectez-le depuis Autres applications."
sidebar_label: Assistants
sidebar_position: 4
slug: /developers/assistants
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Assistants

<GuideByline path="/guide/developers/assistants/" />

**Claude, ChatGPT et les outils de code peuvent préparer vos itinéraires grâce à l’adresse MCP de Waylock.** Vous approuvez chacun sur une page Waylock et vous choisissez ce qu’il peut faire. Il n’a jamais besoin d’une clé d’accès.

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp
```

La même adresse, avec un bouton pour la copier, se trouve sous **Assistants** dans [Autres applications](https://waylock.aoneahsan.com/account/apps).

## En connecter un {/* #connecting-one */}

| Assistant | Étapes |
|---|---|
| Claude | Paramètres → Connecteurs → **Ajouter un connecteur personnalisé**. Collez l’adresse et nommez-le Waylock. Claude ouvre une page Waylock : choisissez ce qu’il peut faire et appuyez sur **Autoriser**. |
| ChatGPT | Paramètres → Connecteurs → **Créer** (activez le mode développeur si on vous le demande). Collez l’adresse, choisissez OAuth et enregistrez. ChatGPT ouvre une page Waylock : choisissez ce qu’il peut faire et appuyez sur **Autoriser**. |
| Claude Code | Lancez la commande ci-dessous dans un terminal, puis tapez `/mcp` dans Claude Code et choisissez `waylock`. Votre navigateur ouvre une page Waylock : choisissez ce qu’il peut faire et appuyez sur **Autoriser**. |
| Cursor | Settings → MCP → **Add new MCP server**. Choisissez Streamable HTTP et collez l’adresse. Cursor ouvre une page Waylock : choisissez ce qu’il peut faire et appuyez sur **Autoriser**. |

```bash
claude mcp add --transport http waylock https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp
```

## La page qui vous demande votre accord {/* #the-page-that-asks-you */}

La page Waylock nomme l’assistant et l’adresse où il retourne, et dit au nom de quel compte il agirait. Vous cochez **Lire**, **Modifier** ou **Supprimer** pour Lieux enregistrés, Plans d’itinéraire, Arrêts et Demandes d’arrêt des trajets, et **Lire** pour Famille et Formule et utilisation. Cochez au moins une case Lire, ou choisissez **Ne pas autoriser**.

- Supprimer reste désactivé tant que vous ne cochez pas la case. Même alors, chaque suppression attend votre accord dans Waylock.
- Avec la [connexion en deux étapes](./two-step-sign-in.md), un navigateur mémorisé peut autoriser un accès en lecture seule sans code. Cocher une case Modifier ou Supprimer en demande un.
- Si tous les assistants que permet votre formule sont déjà connectés, la page le dit. Retirez-en un d’abord dans Autres applications.

Un assistant ne peut jamais lire votre connexion Google, vos codes à six chiffres, vos clés, vos paiements, votre propre clé d’IA ni les plans d’itinéraire de quelqu’un d’autre.

## Ce qu’un assistant peut faire {/* #what-an-assistant-can-do */}

Ses outils suivent les cases que vous cochez, un groupe par partie :

| Outil | Ce qu’il fait |
|---|---|
| `list_places`, `list_routes`, `list_stops`, `list_trip_requests` | Jusqu’à 50 éléments par appel, avec un curseur pour la page suivante. Les arrêts et les demandes d’arrêt se filtrent par `plan_id.eq`, les plans d’itinéraire par `status.eq` |
| `get_…` | Un élément par son identifiant |
| `create_…`, `update_…` | Créer ou modifier un élément, avec les mêmes règles de trajet que [l’API](./api.md#route-plans) |
| `prepare_delete_…` | Vous demande de supprimer un élément. Rien ne part tant que vous n’avez pas confirmé |
| `list_households`, `list_household_memberships`, `list_plan`, `list_usage` et leurs `get_…` | Lecture seule. Aucun outil ne les modifie |

« Ajoute ces six livraisons à la fin de la tournée de mardi », « marque l’arrêt 4 en échec » ou « combien de demandes d’itinéraire ai-je faites aujourd’hui ? » marchent donc, dans la limite de ce que vous avez coché. Chaque appel compte dans les requêtes par jour de votre formule, avec celles de vos clés.

## Les suppressions attendent votre accord {/* #deletes-wait-for-your-yes */}

Quand un assistant supprime un lieu, un plan d’itinéraire, un arrêt ou une demande d’arrêt, il ne fait que préparer la suppression. Il reçoit un lien de la forme `https://waylock.aoneahsan.com/developers/confirm/<id>` et vous le transmet.

1. Ouvrez le lien en étant connecté à Waylock.
2. Vérifiez **Ce qu’il demande de supprimer**.
3. Choisissez **Supprimer**, ou **Garder**.

La demande prend fin 10 minutes après avoir été faite. Si vous ne faites rien, rien n’est supprimé ; redemandez à l’assistant si vous voulez toujours vous en débarrasser. Les demandes encore en attente sont listées sous **En attente de votre accord** dans Autres applications, pour que vous puissiez en ouvrir une plus tard pendant ces 10 minutes.

## Renommer ou déconnecter {/* #renaming-or-disconnecting */}

Tous les assistants que vous avez autorisés sont sous **Connectés** dans Autres applications, avec leur date de connexion et leur dernière activité.

- **Renommer** lui donne un nom de 1 à 60 caractères dans cette liste.
- **Retirer**, puis appuyer encore, le déconnecte. Il ne peut plus accéder à votre compte, même en pleine conversation.

Le retirer sur le site web le retire aussi dans l’application Android, et inversement.
