---
id: verify
title: Comprobar una licencia de Waylock
description: "Cómo puede cualquiera comprobar una licencia de marca blanca de Waylock, por su clave o por el dominio de la copia, y qué responde el servicio de licencias."
sidebar_label: Comprobar una licencia
sidebar_position: 5
slug: /white-label/verify
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Comprobar una licencia de Waylock

<GuideByline path="/guide/white-label/verify/" />

Cada copia con licencia lleva una clave de licencia, que empieza con `WAYLOCK-`, y sirve un archivo de licencia en `/.well-known/waylock-white-label-license.json`. La comprobación la hace nuestro servicio de licencias.

## Por clave {/* #by-key */}

Escribe la clave en [Comprobar una licencia](https://waylock.aoneahsan.com/verify-license). La respuesta es una de estas: válida, pagada pero todavía sin instalar, revocada, no hay ninguna licencia con esta clave, o no es una clave de Waylock. Una licencia válida muestra la empresa a la que pertenece, sus dominios, la fecha de emisión y la fecha hasta la que llegan sus actualizaciones. Nunca muestra un correo ni un precio.

## Por dominio {/* #by-domain */}

Elige **Dominio** en la misma página y escribe la dirección sin `https://`. Nuestro servicio de licencias busca el archivo de licencia de ese dominio y comprueba la clave que indica. Informa si el dominio tiene una licencia válida, indica otro dominio, no tiene archivo o no se pudo consultar.

## En la app {/* #in-the-app */}

Una copia con licencia comprueba su propia clave una vez cada vez que se abre. Si la licencia está revocada o no cubre la dirección en la que funciona, la app muestra un aviso y se pausa. No se elimina nada de lo guardado. Una falla de red nunca pausa la app; vuelve a comprobarla la próxima vez que se abre.
