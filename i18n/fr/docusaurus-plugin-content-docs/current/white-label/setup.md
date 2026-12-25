---
id: setup
title: "Du paiement au lancement"
description: "L’ordre du travail une fois confirmé le paiement d’une licence Waylock en marque blanche : l’identité, votre domaine, votre fiche Google Play et le déploiement."
sidebar_label: Du paiement au lancement
sidebar_position: 3
slug: /white-label/setup
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Du paiement au lancement

<GuideByline path="/guide/white-label/setup/" />

Vous payez par virement bancaire sur notre compte Wise depuis la page de paiement, et vous nous envoyez la référence du virement. L’accès commence quand nous avons confirmé le virement, pas quand vous revenez sur le site web depuis la page de paiement. L’e-mail de licence contient votre clé et votre certificat.

## L’ordre du travail {/* #the-order-of-work */}

1. **Votre identité.** Nous convenons par e-mail du nom, de l’icône et des couleurs de l’application, ainsi que du domaine pour les pages de vos conducteurs.
2. **Votre application.** Nous préparons l’application Android et la fiche du magasin avec vous.
3. **Votre fiche Play.** Vous publiez l’application sous votre compte développeur Google Play. Google l’examine selon son propre calendrier.
4. **Le déploiement.** Nous déployons les services et les pages sur votre domaine, avec votre fichier de licence à l’adresse `/.well-known/waylock-white-label-license.json`.

Aucune date de lancement n’est promise ici : l’examen de Play et vos propres décisions fixent le rythme. Demandez sur la [page du travail sur mesure](https://waylock.aoneahsan.com/white-label/custom-work) si vous avez besoin d’une date convenue par écrit.
