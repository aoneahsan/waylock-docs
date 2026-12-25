---
id: verify
title: "Vérifier une licence Waylock"
description: "Comment n’importe qui peut vérifier une licence Waylock en marque blanche, par sa clé ou par le domaine où elle tourne, et ce que répond le service."
sidebar_label: Vérifier une licence
sidebar_position: 5
slug: /white-label/verify
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Vérifier une licence Waylock

<GuideByline path="/guide/white-label/verify/" />

Chaque exemplaire sous licence porte une clé de licence, qui commence par `WAYLOCK-`, et sert un fichier de licence à l’adresse `/.well-known/waylock-white-label-license.json`. La vérification est assurée par notre service de licences.

## Par clé {/* #by-key */}

Saisissez la clé sur [Vérifier une licence](https://waylock.aoneahsan.com/verify-license). La réponse est l’une des suivantes : valide, payée mais pas encore déployée, révoquée, aucune licence avec cette clé, ou pas une clé Waylock. Une licence valide montre l’entreprise à qui elle est accordée, ses domaines, sa date d’émission et la date jusqu’à laquelle courent ses mises à jour. Elle ne montre jamais d’e-mail ni de prix.

## Par domaine {/* #by-domain */}

Choisissez **Domaine** sur la même page et saisissez l’adresse sans `https://`. Notre service de licences va chercher le fichier de licence de ce domaine et vérifie la clé qu’il indique. Il dit si le domaine a une licence valide, indique un autre domaine, n’a pas de fichier ou n’a pas pu être joint.

## Dans l’application {/* #in-the-app */}

Un exemplaire sous licence vérifie sa propre clé une fois à chaque démarrage. Si la licence est révoquée ou ne couvre pas l’adresse où il tourne, l’application affiche un avis et se met en pause. Rien de ce qui est enregistré n’est supprimé. Une panne de réseau ne met jamais l’application en pause ; elle vérifie de nouveau au démarrage suivant.
