---
id: access-keys
title: Chaves de acesso do Waylock
description: Crie uma chave de acesso do Waylock para a API, escolha o que ela pode ler, alterar ou excluir e quanto tempo dura, e depois mostre, substitua ou remova.
sidebar_label: Chaves de acesso
sidebar_position: 2
slug: /developers/access-keys
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Chaves de acesso

<GuideByline path="/guide/developers/access-keys/" />

**Com uma chave de acesso, uma planilha, um script ou uma ferramenta de despacho usa a [API do Waylock](./api.md) em seu nome, só com o que você marcar.** As chaves têm esta forma: `wl_pat_…`. Você as cria em **Outros apps**, em **Chaves de acesso**: no [site](https://waylock.aoneahsan.com/account/apps) ou nos **Ajustes** do app Android.

Dê a cada ferramenta a própria chave; assim, remover uma só interrompe aquela ferramenta.

## Criar uma chave {/* #making-a-key */}

1. Escolha **Criar uma chave**.
2. Em **Para que serve**, dê um nome que só você vê, como “Planilha do depósito”.
3. Em **O que ela pode fazer**, marque **Ler**, **Alterar** ou **Excluir** para cada parte: Lugares salvos, Planos de rota, Paradas e Pedidos de parada da viagem. Família e Plano e uso têm só **Ler**. Marque pelo menos uma caixa Ler.
4. Em **Quanto tempo ela dura**, escolha 30 dias, 90 dias, um ano ou **Não termina**.
5. Crie a chave e copie. Enviamos um e-mail avisando que uma chave foi criada, nunca com a chave em si.

Excluir fica desligado, a menos que você marque, e Alterar e Excluir só alcançam os seus próprios registros.

**Só uma chave de leitura pode ficar sem data de término.** Uma chave com Alterar ou Excluir marcado precisa terminar em 30 dias, 90 dias ou um ano; o servidor recusa uma que não termine.

## O que cada marcação alcança {/* #what-each-tick-reaches */}

| Marcação | Na API | Endereços |
|---|---|---|
| Lugares salvos | `places:read`, `places:write`, `places:delete` | `/places` |
| Planos de rota | `routes:read`, `routes:write`, `routes:delete` | `/routes` |
| Paradas | `stops:read`, `stops:write`, `stops:delete` | `/stops` |
| Pedidos de parada da viagem | `trip_requests:read`, `trip_requests:write`, `trip_requests:delete` | `/trip_requests` |
| Família | `family:read` | `/households`, `/household_memberships` |
| Plano e uso | `usage:read` | `/plan`, `/usage` |

**Alterar** é o escopo `:write`: ele cria e altera. Uma requisição fora do que a chave tem marcado responde `403`, com o escopo que faltou em `details.scope`.

## Mostrar uma chave de novo {/* #showing-a-key-again */}

O Waylock mostra uma chave nova uma vez. Depois disso, **Mostrar de novo** funciona nos dez minutos seguintes a um login. Se você entrou há mais tempo, a linha pede para **Entrar de novo** e depois traz você de volta à mesma linha. Com o [login em duas etapas](./two-step-sign-in.md) ligado, mostrar uma chave também exige um código novo, mesmo num navegador ou celular lembrado.

A Administração nunca mostra a sua chave. O suporte vê o nome, os primeiros caracteres, as marcações e as datas, e, de um endereço de webhook, só o host.

## Substituir uma chave {/* #replacing-a-key */}

Escolha **Substituir** e depois **Criar a nova chave**. O Waylock cria uma nova chave com o mesmo nome e o mesmo acesso, e a antiga continua funcionando por 24 horas e depois para; a linha dela diz quando. Se a chave antiga tinha data de término, a nova termina 90 dias depois da substituição. Uma chave que não termina é substituída por outra que não termina.

## Remover uma chave {/* #removing-a-key */}

Escolha **Remover** e pressione de novo. A chave para na hora, e a próxima requisição com ela responde `401`.

## Conferir o que uma chave pode fazer {/* #checking-what-a-key-can-do */}

`GET /token` não precisa de nenhuma marcação. Ele responde com o tipo da credencial, o ID da sua conta e os escopos que ela tem:

```bash
curl https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/token \
  -H "Authorization: Bearer $WAYLOCK_KEY"
```

```json
{
  "data": {
    "kind": "pat",
    "user_id": "4c1e8a2f-6b3d-4f90-a7e5-2d9c0b1a8e63",
    "client_id": null,
    "scopes": ["account:read", "routes:read", "stops:read", "stops:write"]
  }
}
```

Cada linha em Outros apps também mostra quando a chave foi criada, quando foi usada pela última vez e quando termina.

## Quantas você pode ter {/* #how-many-you-can-have */}

O Grátis permite 5 chaves ao mesmo tempo, o Pro 25 e o Família 50. Quando todas estiverem em uso, remova uma chave ou [veja os planos](https://waylock.aoneahsan.com/plans). Todos os limites estão na [visão geral](./index.md#limits-on-each-plan).

Mantenha a chave fora de código compartilhado e de repositórios públicos. Quem estiver com ela pode fazer tudo o que ela tem marcado, até você removê-la.
