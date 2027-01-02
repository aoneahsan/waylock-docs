---
id: index
title: Waylock para desenvolvedores
description: "O que um script, um assistente como o Claude ou o ChatGPT, ou o seu servidor pode alcançar na sua conta do Waylock, os três caminhos e o que cada um permite."
sidebar_label: Visão geral
sidebar_position: 1
slug: /developers
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Waylock para desenvolvedores

<GuideByline path="/guide/developers/" />

**Seus lugares salvos, planos de rota, paradas e pedidos de parada da viagem podem ser lidos e alterados de fora do Waylock, por ferramentas que você mesmo conecta.** Uma planilha do depósito com uma chave de acesso, um assistente como o Claude planejando com suas rotas, ou o seu sistema de despacho avisado no momento em que uma parada é marcada como entregue. Você configura cada um em **Outros apps**: no site, em [Conta → Outros apps](https://waylock.aoneahsan.com/account/apps), ou no app Android, em **Ajustes → Outros apps**. Os dois mostram a mesma lista, então o que você remove num lugar sai dos dois.

Cada chave, assistente ou webhook age em seu nome e alcança só os seus próprios registros, e só as partes que você marcar para ele.

## Três caminhos de entrada {/* #three-ways-in */}

| Caminho | Para que serve | Leia |
|---|---|---|
| Uma chave de acesso e a API | Uma planilha, um script ou uma ferramenta de despacho lista seus planos de rota, adiciona paradas a uma rodada em rascunho ou lê os números de hoje | [Chaves de acesso](./access-keys.md), [A API](./api.md) |
| Um assistente | Peça ao Claude, ao ChatGPT, ao Claude Code ou ao Cursor: “adicione estas seis entregas à rodada de terça” ou “quais paradas falharam hoje?” | [Assistentes](./assistants.md) |
| Webhooks | O Waylock envia uma mensagem assinada ao seu servidor quando algo acontece, como uma rota iniciada ou uma parada pulada | [Webhooks](./webhooks.md) |

Não existe feed de calendário. Os planos de rota do Waylock não têm data, então não há nada para colocar num calendário.

## O que um app de fora pode alcançar {/* #what-an-outside-app-can-reach */}

| Parte | O que contém | De fora |
|---|---|---|
| Lugares salvos | Os nomes e pinos que você salvou | Ler, alterar, excluir |
| Planos de rota | Entregas, viagens e rotas simples, com seus ajustes | Ler, alterar, excluir |
| Paradas | Paradas dos seus planos de rota, posições mantidas, janelas de horário e resultados | Ler, alterar, excluir |
| Pedidos de parada da viagem | Paradas que você pediu ao longo de uma viagem, como combustível a 50–60 km | Ler, alterar, excluir |
| Família | As pessoas da casa, os lugares e o seu próprio lugar no grupo | Só leitura |
| Plano e uso | Seu plano, seu nível de IA e os números de hoje | Só leitura |

Excluir é uma marcação à parte, desligada até você escolher. Quando um assistente exclui algo, ele só prepara a exclusão; você a confirma no Waylock em até 10 minutos, ou nada é excluído.

Família e Plano e uso são só leitura, não importa o que a chave diga: um `POST`, `PATCH` ou `DELETE` ali responde `405`. Nada de fora pode convidar alguém, remover um membro, mudar lugares ou mexer num pagamento. A leitura de um grupo nunca cita os outros membros.

## O que um app de fora nunca alcança {/* #what-an-outside-app-can-never-reach */}

- Seu login do Google, os códigos de duas etapas e os códigos de recuperação.
- Suas chaves, os segredos de webhook e sua chave de IA própria.
- Pagamentos, cartões ou qualquer coisa sobre uma compra.
- Os planos de rota de outras pessoas, mesmo de quem está na sua Família.
- Um rastro de GPS. O Waylock não guarda nenhum: por onde você passou só existe nos seus próprios planos de rota e resultados de parada.
- Detalhes da encomenda numa parada. O servidor do Waylock não guarda nenhum.
- A Administração ou a conta de outra pessoa.

Nenhum endereço da API chega a isso, seja o que for que a chave tenha marcado.

## Os endereços {/* #the-addresses */}

| Para que serve | Endereço |
|---|---|
| Base da API | `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1` |
| Documento OpenAPI | [`…/api/v1/openapi.json`](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json), também em [Markdown](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.md). Não precisa de chave |
| MCP, para assistentes | `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp` |
| Confirmar a exclusão de um assistente | `https://waylock.aoneahsan.com/developers/confirm/<id>` |

Os endereços ficam no projeto Supabase do próprio Waylock, por isso não levam o nome `waylock.aoneahsan.com`.

## Limites de cada plano {/* #limits-on-each-plan */}

| Limite | Grátis | Pro | Família |
|---|---|---|---|
| Chaves de acesso ao mesmo tempo | 5 | 25 | 50 |
| Requisições da API e de assistentes por dia | 5.000 | 50.000 | 100.000 |
| Endereços de webhook ao mesmo tempo | 3 | 20 | 40 |
| Assistentes conectados ao mesmo tempo | 3 | 10 | 25 |

As requisições por dia somam todas as suas chaves e assistentes, e o dia recomeça à meia-noite UTC. Cada chave ou assistente também fica limitado a 120 requisições por minuto, para que um script descontrolado pare cedo. Outros apps mostra como você está em **Quanto do plano você usa**. Para ter mais espaço, veja os [planos](https://waylock.aoneahsan.com/plans).

## Login em duas etapas {/* #two-step-sign-in */}

Vale a pena proteger chaves, segredos de assinatura e assistentes conectados. O [login em duas etapas](./two-step-sign-in.md) acrescenta um código de seis dígitos do seu celular depois do Google, e mostrar de novo uma chave salva sempre pede um código novo.

## Em que ponto estamos {/* #where-things-stand */}

A API, o endereço MCP, os webhooks e o login em duas etapas estão no ar desde 21 de novembro de 2026. O Waylock para Android também está aberto a todos (veja a [situação do lançamento](../release-status.md)), então você pode usar Outros apps no site ou no app. As mudanças nesta seção ficam no [registro de mudanças](./changelog.md).
