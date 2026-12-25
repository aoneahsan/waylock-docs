---
id: two-step-sign-in
title: Inicio de sesión en dos pasos en Waylock
description: "Activa el inicio de sesión en dos pasos en el sitio web o en la app, guarda tus códigos, recuerda un dispositivo siete días y qué hacer si pierdes el teléfono."
sidebar_label: Inicio de sesión en dos pasos
sidebar_position: 6
slug: /developers/two-step-sign-in
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Inicio de sesión en dos pasos

<GuideByline path="/guide/developers/two-step-sign-in/" />

**Después de Google, Waylock pide un código de seis dígitos de una app de tu teléfono, para que alguien con tu contraseña de Google siga sin poder abrir tus rutas.** Es opcional para todos y gratis en todos los planes. En el sitio web está en [Cuenta → Inicio de sesión en dos pasos](https://waylock.aoneahsan.com/account/security), y en la app para Android, en **Ajustes → Inicio de sesión en dos pasos**. Si lo activas en uno, queda activado en los dos.

## Configurarlo {/* #setting-it-up */}

Sirve cualquier app de autenticación: Google Authenticator, Microsoft Authenticator, 1Password, Aegis.

1. Elige **Configurar los dos pasos**.
2. Agrega Waylock a tu app de autenticación: escanea el cuadro, o escribe la clave si no puedes escanear. En el teléfono donde usas Waylock, **Abrir en una app de autenticación** le pasa la clave directamente.
3. Escribe el código que te muestra y elige **Activar los dos pasos**.
4. Guarda tus diez códigos de recuperación. Copia los diez o descárgalos como archivo de texto, y elige **Ya los guardé**.

Cada código de recuperación sirve una sola vez, si pierdes o borras tu teléfono. Waylock los muestra solo esta vez, así que guárdalos en un lugar que no sea tu teléfono.

## Iniciar sesión {/* #signing-in */}

Inicia sesión con Google como siempre. Waylock te pide después el código de tu app de autenticación. Los códigos cambian cada 30 segundos; escribe el que aparece ahora. Tras demasiados códigos incorrectos, Waylock te pide esperar y dice hasta cuándo.

## Recordar un navegador o un teléfono durante siete días {/* #remembering-a-browser-or-phone-for-seven-days */}

Debajo de la casilla del código, **Recordar este navegador durante siete días** en el sitio web, o **Recordar este teléfono durante siete días** en la app, viene sin marcar. Márcala y ese navegador o teléfono se salta el código durante siete días, y luego lo vuelve a pedir. Entrar durante ese tiempo no alarga los siete días. Déjala sin marcar en una computadora o un teléfono compartido o prestado.

Un navegador o teléfono recordado nunca se salta:

- El propio Google.
- Mostrar otra vez una clave guardada o el secreto de firma de un webhook. Eso siempre pide un código nuevo.
- Permitir que un [asistente](./assistants.md) cambie o elimine algo.
- Administración, para el equipo de Waylock.

En el sitio web, el navegador se recuerda con una cookie que solo puede leer el servidor de Waylock. En Android, el teléfono lo guarda en su almacén de claves. Los dos aparecen en Inicio de sesión en dos pasos, en **Navegadores recordados** y **Dispositivos recordados**, donde **Olvidar** u **Olvidar todos** hace que pidan un código la próxima vez. Cerrar sesión también olvida ese navegador o teléfono.

**Inicios de sesión recientes** muestra dónde está abierta tu cuenta, y **Cerrar sesión en todos los demás** cierra la sesión en todos los demás navegadores y dispositivos. En el que estás usando sigue abierta.

## Códigos de recuperación {/* #recovery-codes */}

Un código de recuperación tiene diez caracteres con un guion, como `abcde-23456`. En la pantalla del código, elige **Usar un código de recuperación** y escribe uno. Inicia tu sesión una vez y queda gastado. Te enviamos un correo cuando se usa uno, e Inicio de sesión en dos pasos muestra cuántos de los diez te quedan.

Los dos pasos siguen activados después de usar un código de recuperación. Para crear un grupo nuevo, elige **Crear códigos de recuperación nuevos**; hace falta un inicio de sesión de los últimos diez minutos y un código, y el grupo anterior deja de funcionar en el momento en que se crea el nuevo.

## Si pierdes tu teléfono {/* #if-you-lose-your-phone */}

1. Inicia sesión con Google y usa un código de recuperación.
2. En Inicio de sesión en dos pasos, elige **Cambié de teléfono** dentro de los diez minutos siguientes.
3. Agrega Waylock a la app de autenticación del teléfono nuevo y escribe el código que te muestra.

La app de autenticación del teléfono anterior deja de servir para Waylock. Si el teléfono anterior todavía funciona, puedes escribir un código suyo en vez de uno de recuperación.

## Si pierdes tu teléfono y tus códigos de recuperación {/* #if-you-lose-your-phone-and-your-recovery-codes */}

Escribe a soporte a [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com).

**Qué puede hacer soporte:** cuando soporte haya comprobado que eres tú, una persona de administración de Waylock desactiva los dos pasos en tu cuenta. Desde entonces inicias sesión solo con Google hasta que los configures otra vez, y te enviamos un correo para avisarte. Cada restablecimiento queda en el registro de auditoría con su motivo.

**Qué no puede hacer soporte:** ver ni enviarte tus códigos de recuperación, leer tus claves o secretos de firma, configurar los dos pasos por ti, ni desactivárselos a alguien sin comprobar quién es.

## Desactivarlo {/* #turning-it-off */}

Elige **Desactivar los dos pasos** y escribe un código. También se olvidan tus navegadores y dispositivos recordados.

Las cuentas del equipo mantienen los dos pasos activados; si alguien del equipo ya no tiene su teléfono, otra persona de administración con un cargo superior los restablece desde Administración. Administración pide un código nuevo en cada inicio de sesión del equipo, incluso en un navegador recordado.
