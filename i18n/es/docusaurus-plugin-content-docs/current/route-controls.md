---
id: route-controls
title: "¿Cómo funcionan los controles de ruta de Waylock?"
description: "Cómo funcionan los controles de ruta de Waylock: dejar fija una entrega, buscar una parada por distancia y elegir tras un giro equivocado."
sidebar_label: Controles de ruta
sidebar_position: 2
slug: /route-controls
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# ¿Cómo funcionan los controles de ruta de Waylock?

<GuideByline path="/guide/route-controls/" />

Waylock te permite dejar una parada de entrega en su lugar, elegir un rango para una parada de viaje y decidir qué hacer después de un giro equivocado. Algunos de estos controles todavía no terminan sus pruebas en un teléfono real. Antes de confiar en uno, [revisa el estado del lanzamiento](./release-status.md).

## ¿Cómo dejaría una entrega en su posición? {/* #how-would-i-keep-a-delivery-stop-in-position */}

Al fijar una parada, la entrega que elegiste se queda en su lugar mientras el planificador reordena las demás alrededor de ella, dentro de los límites que pongas. Revisa el orden estimado con el vehículo detenido, antes de salir. Los tiempos son estimados.

## ¿Cómo elegiría una parada dentro de un rango de distancia? {/* #how-would-i-choose-a-stop-within-a-distance-range */}

El Planificador de viajes encuentra una parada que coincida dentro de un rango medido por la ruta desde el inicio o desde una parada anterior. Revisa el lugar propuesto y la ruta antes de iniciar la navegación. Una búsqueda puede no encontrar nada.

## ¿Qué pasaría después de un giro equivocado? {/* #what-would-happen-after-a-wrong-turn */}

Tu ruta elegida está pensada para seguir a la vista, dibujada encima del mapa, mientras Google Navigation SDK puede cambiar su propia navegación. Así puedes comparar un camino de vuelta con una ruta nueva. Detente antes de elegir. Los pasos exactos para recuperarse cuando falla el cálculo de una ruta todavía necesitan una prueba en un dispositivo.

## ¿Qué pasos y qué recuperación puede dar esta guía? {/* #what-steps-and-recovery-can-this-guide-give */}

El [inicio de las guías](/) recorre, pantalla por pantalla, las primeras entregas, un primer viaje y la elección después de un giro equivocado. Qué hacer cuando falla el cálculo de una ruta todavía no se ha comprobado en un teléfono real. Hasta entonces, detente antes de elegir y [revisa el estado del lanzamiento](./release-status.md).
