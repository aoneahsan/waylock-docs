---
id: two-step-sign-in
title: "La connexion en deux étapes de Waylock"
description: "Activez la connexion en deux étapes de Waylock, gardez vos codes de récupération, mémorisez un appareil sept jours, et que faire si vous perdez votre téléphone."
sidebar_label: Connexion en deux étapes
sidebar_position: 6
slug: /developers/two-step-sign-in
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Connexion en deux étapes

<GuideByline path="/guide/developers/two-step-sign-in/" />

**Après Google, Waylock demande un code à six chiffres d’une application de votre téléphone : même avec votre mot de passe Google, quelqu’un d’autre ne peut pas ouvrir vos itinéraires.** C’est facultatif pour tout le monde et gratuit dans toutes les formules. Le réglage se trouve sur le site web sous [Compte → Connexion en deux étapes](https://waylock.aoneahsan.com/account/security), et dans l’application Android sous **Réglages → Connexion en deux étapes**. L’activer d’un côté l’active des deux.

## La configurer {/* #setting-it-up */}

Toutes les applications d’authentification conviennent : Google Authenticator, Microsoft Authenticator, 1Password, Aegis.

1. Choisissez **Configurer les deux étapes**.
2. Ajoutez Waylock à votre application d’authentification : scannez le carré, ou tapez la clé si vous ne pouvez pas scanner. Sur le téléphone où tourne Waylock, **Ouvrir dans une application d’authentification** lui passe la clé directement.
3. Tapez le code affiché, puis choisissez **Activer les deux étapes**.
4. Gardez vos dix codes de récupération. Copiez les dix ou téléchargez-les en fichier texte, puis choisissez **Je les ai gardés**.

Chaque code de récupération sert une seule fois, si votre téléphone est perdu ou effacé. Waylock ne les montre qu’à ce moment-là : gardez-les ailleurs que sur votre téléphone.

## Se connecter {/* #signing-in */}

Connectez-vous avec Google comme avant. Waylock demande ensuite le code de votre application d’authentification. Les codes changent toutes les 30 secondes ; tapez celui qui s’affiche maintenant. Après trop de codes faux, Waylock vous demande d’attendre et dit jusqu’à quand.

## Mémoriser un navigateur ou un téléphone pendant sept jours {/* #remembering-a-browser-or-phone-for-seven-days */}

Sous la case du code, **Mémoriser ce navigateur pendant sept jours** sur le site web, ou **Mémoriser ce téléphone pendant sept jours** dans l’application, n’est pas coché. Cochez, et ce navigateur ou ce téléphone ne demande pas le code pendant sept jours, puis le redemande. Revenir entre-temps ne prolonge pas les sept jours. Ne cochez pas sur un ordinateur ou un téléphone partagé ou emprunté.

Un navigateur ou un téléphone mémorisé n’est jamais dispensé de :

- Google lui-même.
- Réafficher une clé enregistrée ou un secret de signature de webhook. Cela demande toujours un nouveau code.
- Autoriser un [assistant](./assistants.md) à modifier ou supprimer quoi que ce soit.
- Admin, pour l’équipe Waylock.

Sur le site web, le navigateur est mémorisé par un cookie que seul le serveur de Waylock peut lire. Sur Android, le téléphone le garde dans son magasin de clés. Les deux sont listés dans Connexion en deux étapes, sous **Navigateurs mémorisés** et **Appareils mémorisés**, où **Oublier** ou **Tout oublier** leur fait redemander un code la prochaine fois. Se déconnecter fait aussi oublier ce navigateur ou ce téléphone.

**Connexions récentes** liste les endroits où votre compte est connecté, et **Se déconnecter partout ailleurs** déconnecte tous les autres navigateurs et appareils. Celui que vous utilisez reste connecté.

## Les codes de récupération {/* #recovery-codes */}

Un code de récupération, c’est dix caractères et un tiret, comme `abcde-23456`. Sur l’écran du code, choisissez **Utiliser plutôt un code de récupération** et tapez-en un. Il vous connecte une fois, puis il est épuisé. Vous recevez un e-mail quand l’un d’eux est utilisé, et Connexion en deux étapes montre combien il en reste sur les dix.

Les deux étapes restent activées après un code de récupération. Pour créer une nouvelle série, choisissez **Créer de nouveaux codes de récupération** ; il faut une connexion de moins de dix minutes et un code, et l’ancienne série cesse de marcher dès que la nouvelle est créée.

## Si vous perdez votre téléphone {/* #if-you-lose-your-phone */}

1. Connectez-vous avec Google, puis utilisez un code de récupération.
2. Dans Connexion en deux étapes, choisissez **Vous avez changé de téléphone** dans les dix minutes.
3. Ajoutez Waylock à l’application d’authentification du nouveau téléphone et tapez le code affiché.

L’application d’authentification de l’ancien téléphone ne marche plus pour Waylock. Si l’ancien téléphone marche encore, vous pouvez taper un de ses codes au lieu d’un code de récupération.

## Si vous perdez votre téléphone et vos codes de récupération {/* #if-you-lose-your-phone-and-your-recovery-codes */}

Écrivez à l’assistance à [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com).

**Ce que l’assistance peut faire :** une fois qu’elle a vérifié que c’est bien vous, un admin Waylock désactive la connexion en deux étapes pour votre compte. Vous vous connectez alors avec Google seul jusqu’à ce que vous la configuriez de nouveau, et un e-mail vous prévient que c’est fait. Chaque réinitialisation est consignée avec son motif.

**Ce que l’assistance ne peut pas faire :** voir ou envoyer vos codes de récupération, lire vos clés ou vos secrets de signature, configurer les deux étapes à votre place, ou les désactiver pour quelqu’un sans avoir vérifié son identité.

## La désactiver {/* #turning-it-off */}

Choisissez **Désactiver les deux étapes** et tapez un code. Vos navigateurs et appareils mémorisés sont oubliés aussi.

Les comptes de l’équipe gardent les deux étapes activées ; si un membre de l’équipe n’a plus son téléphone, un admin de rang supérieur les réinitialise depuis Admin. Admin demande un nouveau code à chaque connexion de l’équipe, même sur un navigateur mémorisé.
