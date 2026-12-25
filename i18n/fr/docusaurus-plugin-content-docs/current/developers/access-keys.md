---
id: access-keys
title: "Les clés d’accès Waylock"
description: "Créez une clé d’accès pour l’API de Waylock, choisissez ce qu’elle peut faire et combien de temps elle dure, puis réaffichez-la, remplacez-la ou retirez-la."
sidebar_label: Clés d’accès
sidebar_position: 2
slug: /developers/access-keys
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Clés d’accès

<GuideByline path="/guide/developers/access-keys/" />

**Une clé d’accès permet à un tableur, un script ou un outil de répartition d’utiliser l’[API de Waylock](./api.md) en votre nom, avec seulement ce que vous cochez.** Les clés ressemblent à `wl_pat_…`. Vous les créez dans **Autres applications**, sous **Clés d’accès** : sur le [site web](https://waylock.aoneahsan.com/account/apps) ou dans les **Réglages** de l’application Android.

Donnez à chaque outil sa propre clé : en retirer une n’arrête que cet outil.

## Créer une clé {/* #making-a-key */}

1. Choisissez **Créer une clé**.
2. Sous **À quoi elle sert**, donnez-lui un nom que vous seul verrez, comme « Tableur du dépôt ».
3. Sous **Ce qu’elle peut faire**, cochez **Lire**, **Modifier** ou **Supprimer** pour chaque partie : Lieux enregistrés, Plans d’itinéraire, Arrêts et Demandes d’arrêt des trajets. Famille et Formule et utilisation n’ont que **Lire**. Cochez au moins une case Lire.
4. Sous **Combien de temps elle dure**, choisissez 30 jours, 90 jours, un an ou **N’expire jamais**.
5. Créez la clé et copiez-la. Un e-mail vous prévient qu’une clé a été créée, sans jamais donner la clé.

Supprimer reste désactivé tant que vous ne cochez pas la case, et Modifier et Supprimer ne touchent que vos propres données.

**Seule une clé en lecture seule peut rester sans date de fin.** Une clé avec une case Modifier ou Supprimer cochée doit expirer après 30 jours, 90 jours ou un an ; le serveur refuse celle qui n’expirerait jamais.

## Ce que chaque case ouvre {/* #what-each-tick-reaches */}

| Case | Dans l’API | Adresses |
|---|---|---|
| Lieux enregistrés | `places:read`, `places:write`, `places:delete` | `/places` |
| Plans d’itinéraire | `routes:read`, `routes:write`, `routes:delete` | `/routes` |
| Arrêts | `stops:read`, `stops:write`, `stops:delete` | `/stops` |
| Demandes d’arrêt des trajets | `trip_requests:read`, `trip_requests:write`, `trip_requests:delete` | `/trip_requests` |
| Famille | `family:read` | `/households`, `/household_memberships` |
| Formule et utilisation | `usage:read` | `/plan`, `/usage` |

**Modifier** correspond au droit `:write` : il crée et il modifie. Une requête hors des cases d’une clé répond `403`, avec le droit qu’il lui fallait dans `details.scope`.

## Réafficher une clé {/* #showing-a-key-again */}

Waylock montre une nouvelle clé une seule fois. Ensuite, **Réafficher** marche dans les dix minutes qui suivent une connexion. Si votre connexion est plus ancienne, la ligne vous propose de **Se reconnecter**, puis vous ramène à la même ligne. Avec la [connexion en deux étapes](./two-step-sign-in.md), afficher une clé demande aussi un nouveau code, même sur un navigateur ou un téléphone mémorisé.

Admin ne montre jamais votre clé. L’assistance voit son nom, ses premiers caractères, ses cases et ses dates, et d’une adresse de webhook, seulement l’hôte.

## Remplacer une clé {/* #replacing-a-key */}

Choisissez **Remplacer**, puis **Créer la nouvelle clé**. Waylock crée une nouvelle clé avec le même nom et les mêmes droits, et l’ancienne marche encore 24 heures, puis s’arrête ; sa ligne dit quand. Si l’ancienne clé avait une date de fin, la nouvelle expire 90 jours après le remplacement. Une clé qui n’expire jamais est remplacée par une autre qui n’expire jamais.

## Retirer une clé {/* #removing-a-key */}

Choisissez **Retirer**, puis appuyez encore. La clé s’arrête tout de suite, et la prochaine requête avec elle répond `401`.

## Vérifier ce qu’une clé peut faire {/* #checking-what-a-key-can-do */}

`GET /token` ne demande aucune case. Il répond avec le type d’accès, l’identifiant de votre compte et les droits qu’il porte :

```bash
curl https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/token \
  -H "Authorization: Bearer $WAYLOCK_KEY"
```

```json
{
  "data": {
    "kind": "pat",
    "user_id": "4c1e8a2f-6b3d-4f90-a7e5-2d9c0b1a8e63",
    "client_id": null,
    "scopes": ["account:read", "routes:read", "stops:read", "stops:write"]
  }
}
```

Chaque ligne d’Autres applications montre aussi quand la clé a été créée, quand elle a servi pour la dernière fois et quand elle expire.

## Combien de clés vous pouvez avoir {/* #how-many-you-can-have */}

Gratuit permet 5 clés à la fois, Pro 25 et Famille 50. Quand toutes sont utilisées, retirez une clé ou [voyez les formules](https://waylock.aoneahsan.com/plans). Toutes les limites sont dans la [vue d’ensemble](./index.md#limits-on-each-plan).

Ne laissez jamais une clé dans du code partagé ou un dépôt public. Quiconque la possède peut faire ce que ses cases permettent, jusqu’à ce que vous la retiriez.
