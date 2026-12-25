---
id: verify
title: Verificar uma licença do Waylock
description: "Como qualquer pessoa pode verificar uma licença white-label do Waylock, pela chave ou pelo domínio da cópia licenciada, e o que o serviço responde."
sidebar_label: Verificar uma licença
sidebar_position: 5
slug: /white-label/verify
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Verificar uma licença do Waylock

<GuideByline path="/guide/white-label/verify/" />

Toda cópia licenciada leva uma chave de licença, que começa com `WAYLOCK-`, e publica um arquivo de licença em `/.well-known/waylock-white-label-license.json`. A verificação é feita pelo nosso serviço de licenciamento.

## Pela chave {/* #by-key */}

Digite a chave em [Verificar uma licença](https://waylock.aoneahsan.com/verify-license). A resposta é uma destas: válida, paga mas ainda não implantada, revogada, nenhuma licença com esta chave, ou não é uma chave do Waylock. Uma licença válida mostra a empresa licenciada, os domínios dela, a data de emissão e a data até a qual vão as atualizações. Ela nunca mostra um e-mail nem um preço.

## Pelo domínio {/* #by-domain */}

Escolha **Domínio** na mesma página e digite o endereço sem `https://`. Nosso serviço de licenciamento busca o arquivo de licença desse domínio e confere a chave que ele cita. Ele informa se o domínio tem uma licença válida, se cita outro domínio, se não tem arquivo ou se não pôde ser alcançado.

## No app {/* #in-the-app */}

Uma cópia licenciada confere a própria chave uma vez a cada vez que abre. Se a licença foi revogada ou não cobre o endereço em que a cópia roda, o app mostra um aviso e entra em pausa. Nada do que foi salvo é excluído. Uma falha de rede nunca pausa o app; ele confere de novo na próxima abertura.
