---
id: route-controls
title: Como as rotas do Waylock devem funcionar?
description: "Como os controles de rota planejados do Waylock devem funcionar: manter uma entrega, achar uma parada por distância e escolher depois de uma curva errada."
sidebar_label: Controles de rota
sidebar_position: 2
slug: /route-controls
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Como as rotas do Waylock devem funcionar?

<GuideByline path="/guide/route-controls/" />

A ideia do Waylock é permitir que você mantenha uma parada de entrega no lugar, escolha uma faixa para uma parada de viagem e decida o que fazer depois de uma curva errada. Ainda falta a comprovação em aparelhos. Antes de tratar isto como passos disponíveis, [confira a situação do lançamento](./release-status.md).

## Como eu manteria uma parada de entrega na posição? {/* #how-would-i-keep-a-delivery-stop-in-position */}

A trava de parada deve manter no lugar uma parada de entrega escolhida enquanto o planejador reordena as outras em volta dela, dentro dos limites que você definir. Confira a ordem estimada com o veículo parado, antes de sair. Os tempos são estimativas.

## Como eu escolheria uma parada numa faixa de distância? {/* #how-would-i-choose-a-stop-within-a-distance-range */}

O Planejador de viagens deve achar uma parada numa faixa medida ao longo da rota, a partir da partida ou de uma parada anterior. Confira o lugar proposto e a rota antes da navegação. Uma busca pode não achar nada.

## O que aconteceria depois de uma curva errada? {/* #what-would-happen-after-a-wrong-turn */}

A rota que você escolheu foi projetada para continuar visível, desenhada sobre o mapa, enquanto o Google Navigation SDK pode recalcular a navegação dele; assim, você compara um caminho de volta com uma nova rota. Pare antes de escolher. Os passos exatos para se recuperar quando o cálculo de uma rota falha ainda precisam de um teste num aparelho.

## Que passos e que recuperação este guia pode dar? {/* #what-steps-and-recovery-can-this-guide-give */}

Nenhum ainda. O teste no aparelho precisa mostrar os controles reais da trava de parada, do Planejador de viagens e da escolha de rota antes que o guia possa citar passos que um motorista consiga seguir. Ele também precisa mostrar o que continua seguro depois que o cálculo de uma rota falha e como o motorista se recupera. Até lá, [confira a situação do lançamento](./release-status.md).
