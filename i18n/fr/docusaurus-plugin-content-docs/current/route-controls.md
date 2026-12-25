---
id: route-controls
title: "Comment les itinéraires Waylock doivent-ils marcher ?"
description: "Comment doivent marcher les commandes prévues dans Waylock : garder un arrêt, en trouver un dans une plage de distance, choisir après un mauvais virage."
sidebar_label: Commandes d’itinéraire
sidebar_position: 2
slug: /route-controls
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Comment les itinéraires Waylock doivent-ils marcher ?

<GuideByline path="/guide/route-controls/" />

Waylock est prévu pour vous permettre de garder un arrêt de livraison à sa place, de choisir une plage pour un arrêt de trajet et de décider quoi faire après un mauvais virage. La preuve sur appareil manque encore. Avant de considérer ces étapes comme disponibles, [vérifiez l’état de la version](./release-status.md).

## Comment garder un arrêt de livraison à sa position ? {/* #how-would-i-keep-a-delivery-stop-in-position */}

Un verrou d’arrêt est prévu pour garder à sa place un arrêt de livraison choisi pendant que le planificateur réordonne les autres autour, dans les limites que vous fixez. Regardez l’ordre estimé à l’arrêt, avant de partir. Les durées sont des estimations.

## Comment choisir un arrêt dans une plage de distance ? {/* #how-would-i-choose-a-stop-within-a-distance-range */}

Le Planificateur de trajets est prévu pour trouver un arrêt dans une plage mesurée le long de l’itinéraire, depuis le départ ou depuis un arrêt précédent. Vérifiez le lieu proposé et l’itinéraire avant le guidage. Une recherche peut ne rien trouver.

## Que se passerait-il après un mauvais virage ? {/* #what-would-happen-after-a-wrong-turn */}

L’itinéraire que vous avez choisi est conçu pour rester visible par-dessus la carte pendant que le Google Navigation SDK recalcule éventuellement son propre guidage, pour que vous puissiez comparer un chemin de retour et un nouvel itinéraire. Arrêtez-vous avant de choisir. La marche à suivre exacte quand un calcul d’itinéraire échoue doit encore être testée sur appareil.

## Quelles étapes et quelles solutions ce guide peut-il donner ? {/* #what-steps-and-recovery-can-this-guide-give */}

Aucune pour l’instant. Le test sur appareil doit montrer les vraies commandes de verrou d’arrêt, de Planificateur de trajets et de choix d’itinéraire avant que le guide puisse nommer des étapes à suivre pour un conducteur. Il doit aussi montrer ce qui reste sûr après l’échec d’un calcul d’itinéraire et comment le conducteur s’en sort. D’ici là, [vérifiez l’état de la version](./release-status.md).
