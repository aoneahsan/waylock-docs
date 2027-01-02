---
id: route-controls
title: "Comment marchent les commandes d’itinéraire de Waylock ?"
description: "Comment marchent les commandes d’itinéraire de Waylock : garder un arrêt, en trouver un dans une plage de distance, choisir après un mauvais virage."
sidebar_label: Commandes d’itinéraire
sidebar_position: 2
slug: /route-controls
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Comment marchent les commandes d’itinéraire de Waylock ?

<GuideByline path="/guide/route-controls/" />

Waylock vous permet de garder un arrêt de livraison à sa place, de choisir une plage pour un arrêt de trajet et de décider quoi faire après un mauvais virage. Certaines de ces commandes n’ont pas encore passé toutes leurs vérifications sur un vrai téléphone. Avant de compter sur l’une d’elles, [vérifiez l’état de la version](./release-status.md).

## Comment garder un arrêt de livraison à sa position ? {/* #how-would-i-keep-a-delivery-stop-in-position */}

Un verrou d’arrêt garde à sa place un arrêt de livraison choisi pendant que le planificateur réordonne les autres autour, dans les limites que vous fixez. Regardez l’ordre estimé à l’arrêt, avant de partir. Les durées sont des estimations.

## Comment choisir un arrêt dans une plage de distance ? {/* #how-would-i-choose-a-stop-within-a-distance-range */}

Le Planificateur de trajets trouve un arrêt dans une plage mesurée le long de l’itinéraire, depuis le départ ou depuis un arrêt précédent. Vérifiez le lieu proposé et l’itinéraire avant le guidage. Une recherche peut ne rien trouver.

## Que se passerait-il après un mauvais virage ? {/* #what-would-happen-after-a-wrong-turn */}

L’itinéraire que vous avez choisi est conçu pour rester visible par-dessus la carte pendant que le Google Navigation SDK recalcule éventuellement son propre guidage, pour que vous puissiez comparer un chemin de retour et un nouvel itinéraire. Arrêtez-vous avant de choisir. La marche à suivre exacte quand un calcul d’itinéraire échoue doit encore être testée sur appareil.

## Quelles étapes et quelles solutions ce guide peut-il donner ? {/* #what-steps-and-recovery-can-this-guide-give */}

L’[accueil des guides](/) détaille, écran par écran, une première tournée, un premier trajet et le choix après un mauvais virage. Ce qu’il faut faire quand un calcul d’itinéraire échoue n’a pas encore été vérifié sur un vrai téléphone. D’ici là, arrêtez-vous avant de choisir et [vérifiez l’état de la version](./release-status.md).
