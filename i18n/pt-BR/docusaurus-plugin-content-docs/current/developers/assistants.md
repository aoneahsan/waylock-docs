---
id: assistants
title: "Conecte o Claude ou o ChatGPT ao Waylock"
description: Adicione o endereço MCP do Waylock a um assistente, aprove o que ele pode fazer, confirme as exclusões que ele pedir e desconecte-o em Outros apps.
sidebar_label: Assistentes
sidebar_position: 4
slug: /developers/assistants
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Assistentes

<GuideByline path="/guide/developers/assistants/" />

**Claude, ChatGPT e ferramentas de programação podem planejar com suas rotas pelo endereço MCP do Waylock.** Você aprova cada um numa página do Waylock e escolhe o que ele pode fazer. Ele nunca precisa de uma chave de acesso.

```text
https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp
```

O mesmo endereço, com um botão de copiar, está em **Assistentes**, em [Outros apps](https://waylock.aoneahsan.com/account/apps).

## Conectar um assistente {/* #connecting-one */}

| Assistente | Passos |
|---|---|
| Claude | Configurações → Conectores → **Adicionar conector personalizado**. Cole o endereço e dê o nome Waylock. O Claude abre uma página do Waylock: escolha o que ele pode fazer e pressione **Permitir**. |
| ChatGPT | Configurações → Conectores → **Criar** (ligue o modo de desenvolvedor, se ele pedir). Cole o endereço, escolha OAuth e salve. O ChatGPT abre uma página do Waylock: escolha o que ele pode fazer e pressione **Permitir**. |
| Claude Code | Execute o comando abaixo num terminal, digite `/mcp` no Claude Code e escolha `waylock`. Seu navegador abre uma página do Waylock: escolha o que ele pode fazer e pressione **Permitir**. |
| Cursor | Settings → MCP → **Add new MCP server**. Escolha Streamable HTTP e cole o endereço. O Cursor abre uma página do Waylock: escolha o que ele pode fazer e pressione **Permitir**. |

```bash
claude mcp add --transport http waylock https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp
```

## A página que pergunta a você {/* #the-page-that-asks-you */}

A página do Waylock diz o nome do assistente e o endereço para onde ele volta, e em nome de qual conta ele agiria. Você marca **Ler**, **Alterar** ou **Excluir** para Lugares salvos, Planos de rota, Paradas e Pedidos de parada da viagem, e **Ler** para Família e Plano e uso. Marque pelo menos uma caixa Ler ou escolha **Não permitir**.

- Excluir fica desligado, a menos que você marque. Mesmo assim, cada exclusão espera o seu sim no Waylock.
- Com o [login em duas etapas](./two-step-sign-in.md) ligado, um navegador lembrado pode permitir acesso só de leitura sem código. Marcar qualquer caixa Alterar ou Excluir pede um.
- Se todos os assistentes que seu plano permite já estiverem conectados, a página avisa. Primeiro, remova um em Outros apps.

Um assistente nunca pode ler seu login do Google, os códigos de duas etapas, as chaves, os pagamentos, sua chave de IA própria ou os planos de rota de outra pessoa.

## O que um assistente pode fazer {/* #what-an-assistant-can-do */}

As ferramentas dele seguem as suas marcações, um conjunto por parte:

| Ferramenta | O que faz |
|---|---|
| `list_places`, `list_routes`, `list_stops`, `list_trip_requests` | Até 50 registros por chamada, com um cursor para a próxima página. Paradas e pedidos da viagem são filtrados por `plan_id.eq`; planos de rota, por `status.eq` |
| `get_…` | Um registro pelo ID |
| `create_…`, `update_…` | Cria ou altera um registro, com as mesmas regras de viagem da [API](./api.md#route-plans) |
| `prepare_delete_…` | Pede a você para excluir um registro. Nada é excluído até você confirmar |
| `list_households`, `list_household_memberships`, `list_plan`, `list_usage` e seus `get_…` | Só leitura. Não há ferramentas que alterem isso |

Assim, “adicione estas seis entregas ao fim da rodada de terça”, “marque a parada 4 como não entregue” ou “quantos pedidos de rota eu fiz hoje?” funcionam, dentro do que você marcou. Cada chamada conta nas requisições por dia do seu plano, junto com as suas chaves.

## As exclusões esperam o seu sim {/* #deletes-wait-for-your-yes */}

Quando um assistente exclui um lugar, um plano de rota, uma parada ou um pedido de parada da viagem, ele só prepara a exclusão. Recebe de volta um link no formato `https://waylock.aoneahsan.com/developers/confirm/<id>` e o passa para você.

1. Abra o link com sua conta do Waylock aberta.
2. Confira **O que ele pediu para excluir**.
3. Escolha **Excluir** ou **Manter**.

O pedido termina 10 minutos depois de feito. Se você não fizer nada, nada é excluído; peça de novo pelo assistente se ainda quiser excluir. Os pedidos que ainda aguardam ficam listados em **Esperando o seu sim**, em Outros apps, então você pode abrir um mais tarde dentro desses 10 minutos.

## Renomear ou desconectar {/* #renaming-or-disconnecting */}

Todos os assistentes que você permitiu ficam em **Conectados**, em Outros apps, com a data da conexão e do último uso.

- **Renomear** dá a ele um nome com 1 a 60 caracteres nessa lista.
- **Remover**, pressionado duas vezes, o desconecta. Ele não acessa mais sua conta, nem no meio de uma conversa.

Remover um assistente no site também o remove no app Android, e vice-versa.
