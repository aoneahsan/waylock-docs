---
id: changelog
title: Registro de mudanças do Waylock para desenvolvedores
description: "Mudanças com data na API do Waylock, no endereço MCP para assistentes, nos webhooks assinados e no login em duas etapas, das mais novas às mais antigas."
sidebar_label: Registro de mudanças
sidebar_position: 7
slug: /developers/changelog
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Registro de mudanças para desenvolvedores

<GuideByline path="/guide/developers/changelog/" />

Mudanças no que os apps de fora podem alcançar no Waylock, das mais novas às mais antigas. O [documento OpenAPI](https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1/openapi.json) sempre descreve a API como ela funciona agora.

## 21 de novembro de 2026 {/* #21-november-2026 */}

A primeira versão, `v1`, entrou no ar.

- **API** em `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/api/v1`: lugares salvos, planos de rota, paradas e pedidos de parada da viagem para ler, alterar e excluir; Família e Plano e uso para ler. [A API](./api.md)
- **Chaves de acesso** (`wl_pat_…`) com as marcações Ler, Alterar e Excluir por parte. Uma chave que pode alterar algo sempre tem data de término. [Chaves de acesso](./access-keys.md)
- **MCP** em `https://tmaycqghtpbonstmonjd.supabase.co/functions/v1/mcp` para Claude, ChatGPT, Claude Code e Cursor. A exclusão pedida por um assistente espera o seu sim por 10 minutos. [Assistentes](./assistants.md)
- **Webhooks** para 14 eventos, além de `webhook.test`, assinados no padrão Standard Webhooks. [Webhooks](./webhooks.md)
- **Login em duas etapas** no site e no app Android, com dez códigos de recuperação e a opção de lembrar um navegador ou celular por sete dias. [Login em duas etapas](./two-step-sign-in.md)
- Sem feed de calendário: os planos de rota não têm data.
