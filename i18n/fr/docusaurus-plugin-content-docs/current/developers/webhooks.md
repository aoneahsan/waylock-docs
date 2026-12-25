---
id: webhooks
title: "Les webhooks de Waylock"
description: "Tous les événements Waylock avec des exemples, la vérification de la signature Standard Webhooks, les nouveaux essais, et comment arrêter une adresse."
sidebar_label: Webhooks
sidebar_position: 5
slug: /developers/webhooks
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Webhooks

<GuideByline path="/guide/developers/webhooks/" />

**Waylock envoie un message signé à votre adresse quand quelque chose se passe, comme un arrêt marqué Livré.** Votre système vérifie la signature, puis va chercher ce qu’il lui faut avec une [clé d’accès](./access-keys.md). Vous ajoutez les adresses dans [Autres applications](https://waylock.aoneahsan.com/account/apps), sous **Webhooks**.

## Ajouter une adresse {/* #adding-an-address */}

1. Choisissez **Ajouter une adresse**.
2. Saisissez une adresse `https://` complète, sur le port 443 ou 8443, sans nom d’utilisateur ni mot de passe, comme `https://hooks.your-depot.co.uk/waylock`.
3. Ajoutez une note si vous voulez et, sous **Envoyer quand**, choisissez au moins un événement.
4. Laissez **Inclure ce qui a été écrit** désactivé, sauf si votre système a besoin des quelques valeurs que cela ajoute (voir [plus bas](#include-what-was-written)).
5. Copiez le secret de signature. Il commence par `whsec_` et, comme une clé, ne se réaffiche que dans les dix minutes qui suivent une connexion.

Waylock n’envoie qu’à des adresses publiques. Une adresse à l’intérieur d’un réseau privé, sur les domaines de Waylock ou sur Supabase est refusée.

## À quoi ressemble un message {/* #what-a-message-looks-like */}

Chaque message est un `POST` avec un corps en JSON :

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

`data` porte l’`id` de l’élément, son `kind` et `occurred_at`. Rien d’autre, sauf si vous cochez **Inclure ce qui a été écrit**. Les coordonnées ne voyagent jamais dans un message, avec ou sans cette case.

`webhook-id` reste le même à chaque nouvel essai et quand vous choisissez **Renvoyer**, pour que votre système puisse ignorer un doublon.

## Événements {/* #events */}

| Événement | Envoyé quand | `data.kind` | `data.id` désigne |
|---|---|---|---|
| `place.saved` | Un lieu est enregistré | `place` | le lieu |
| `place.updated` | Un lieu enregistré change | `place` | le lieu |
| `place.removed` | Un lieu enregistré est supprimé | `place` | le lieu |
| `route.planned` | Un plan d’itinéraire est créé | `route` | le plan d’itinéraire |
| `route.started` | Un plan d’itinéraire est commencé (`status` passe à `active`) | `route` | le plan d’itinéraire |
| `route.updated` | Autre chose change dans un plan d’itinéraire, archivage compris | `route` | le plan d’itinéraire |
| `route.finished` | Un plan d’itinéraire est terminé (`status` passe à `completed`) | `route` | le plan d’itinéraire |
| `route.deleted` | Un plan d’itinéraire est supprimé | `route` | le plan d’itinéraire |
| `stop.delivered` | Un arrêt en attente est marqué Livré | `stop` | l’arrêt |
| `stop.failed` | Un arrêt en attente est marqué Livraison impossible | `stop` | l’arrêt |
| `stop.skipped` | Un arrêt en attente est ignoré | `stop` | l’arrêt |
| `household.member_joined` | Quelqu’un rejoint votre foyer, ou vous en rejoignez un | `household` | le foyer |
| `household.member_left` | Quelqu’un quitte votre foyer, ou vous en quittez un | `household` | le foyer |
| `plan.changed` | Votre formule change | `plan` | la fiche de la formule |
| `webhook.test` | Vous choisissez **Envoyer un test** | | |

Les événements partent pour les changements faits n’importe où : dans l’application, sur le site web, par une clé ou par un assistant. Un événement de foyer va au propriétaire du foyer et à la personne concernée, et ne dit jamais qui est arrivé ou parti.

Un message court, comme chaque événement en envoie par défaut :

```json
{"type":"route.started","timestamp":"2026-11-21T06:52:17.204Z","data":{"id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","kind":"route","occurred_at":"2026-11-21T06:52:17.204Z"}}
```

```json
{"type":"household.member_joined","timestamp":"2026-11-21T18:03:41.930Z","data":{"id":"e71a4c9b-0d2f-4b86-a3e5-9c1d7f2b6a04","kind":"household","occurred_at":"2026-11-21T18:03:41.930Z"}}
```

```json
{"type":"plan.changed","timestamp":"2026-11-21T09:15:02.118Z","data":{"id":"3b8e1f5a-6c2d-4a97-b0e4-d5f9a2c7e183","kind":"plan","occurred_at":"2026-11-21T09:15:02.118Z"}}
```

Le message de test :

```json
{"type":"webhook.test","timestamp":"2026-11-21T10:30:00.000Z","data":{"message":"Test event"}}
```

### Inclure ce qui a été écrit {/* #include-what-was-written */}

Quand la case est cochée pour une adresse, ses messages ajoutent quelques valeurs :

| Partie | Ajouté |
|---|---|
| Lieux | `label` |
| Plans d’itinéraire | `route_kind` (`simple`, `delivery` ou `trip`) et `status` |
| Arrêts | `plan_id`, `seq` et `status` |
| Foyers, formule | Rien |

```json
{"type":"stop.failed","timestamp":"2026-11-21T12:41:09.655Z","data":{"id":"c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37","kind":"stop","occurred_at":"2026-11-21T12:41:09.655Z","plan_id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","seq":4,"status":"failed"}}
```

```json
{"type":"place.saved","timestamp":"2026-11-21T08:02:33.071Z","data":{"id":"9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70","kind":"place","occurred_at":"2026-11-21T08:02:33.071Z","label":"Depot gate B"}}
```

Jamais les coordonnées, les identifiants de lieu Google, les points de départ ou d’arrivée, les positions gardées d’un arrêt, les notes de colis ou les photos, un e-mail, ni le nom d’une autre personne. Pour tout le reste, allez chercher l’élément avec une clé.

## Vérifier la signature {/* #checking-the-signature */}

Waylock signe chaque message selon <NewTabLink href="https://www.standardwebhooks.com/" rel="noopener noreferrer nofollow">Standard Webhooks</NewTabLink>. Le texte signé est `webhook-id`, un point, `webhook-timestamp`, un point, puis le corps brut, exactement tel qu’il est reçu. La signature est le HMAC-SHA256 de ce texte, avec pour clé la partie de votre secret située après `whsec_`, décodée en base64, puis encodée en base64 et précédée de `v1,`. `webhook-signature` peut en contenir plusieurs, séparées par des espaces, pendant qu’un secret est remplacé ; acceptez le message si l’une d’elles correspond.

Vérifiez le corps brut, jamais du JSON que vous avez analysé puis réécrit, et refusez un horodatage à plus de cinq minutes de l’heure actuelle.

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

### Un message pour vos tests {/* #a-message-to-test-against */}

Les deux fonctions ci-dessus renvoient vrai pour le [message montré plus haut](#what-a-message-looks-like), avec `now` réglé sur `1795262340` et ce secret d’exemple :

```text
whsec_d2F5bG9jay1kb2NzLXNhbXBsZS1zaWduaW5nLXNlY3JldC0zMmIh
```

Il ne signe rien de réel. Changez un seul caractère du corps, et les deux renvoient faux.

## Réponses et nouveaux essais {/* #answering-and-retries */}

Répondez par n’importe quel `2xx` dans les 10 secondes. Toute autre réponse, ou aucune, compte comme un essai raté. Waylock réessaie après 5 secondes, 5 minutes, 30 minutes, 2 heures, 5 heures, 10 heures et 10 heures : huit essais en tout, sur un peu plus de 27 heures. Répondez `410 Gone` et Waylock désactive l’adresse tout de suite.

Une adresse qui échoue pendant cinq jours est désactivée par Waylock. Sa ligne indique **Désactivée par Waylock** ; corrigez l’adresse, puis choisissez **Réactiver**.

Le **Journal des envois** de chaque adresse montre tous les messages, la réponse et le numéro de l’essai, avec l’heure du prochain. **Renvoyer** en envoie un de nouveau avec le même `webhook-id`.

## Remplacer le secret {/* #replacing-the-secret */}

Choisissez **Remplacer le secret**. Pendant les 24 heures suivantes, chaque message porte deux signatures, une par secret, pour que votre système puisse changer sans perdre un message. Ensuite, seul le nouveau secret signe.

## Mettre en pause ou retirer une adresse {/* #pausing-or-removing-an-address */}

- **Mettre en pause** l’arrête. Pendant ce temps, rien n’est envoyé ni mis en attente. **Réactiver** envoie les nouveaux événements à partir de ce moment.
- **Retirer**, puis appuyer encore, supprime l’adresse. Plus rien ne lui est envoyé.

Gratuit permet 3 adresses de webhook à la fois, Pro 20 et Famille 40.
