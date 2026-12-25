---
id: webhooks
title: Webhooks do Waylock
description: "Todos os eventos que o Waylock pode enviar, com exemplos, como conferir a assinatura Standard Webhooks, as novas tentativas e como pausar um endereço."
sidebar_label: Webhooks
sidebar_position: 5
slug: /developers/webhooks
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Webhooks

<GuideByline path="/guide/developers/webhooks/" />

**O Waylock envia uma mensagem assinada ao seu endereço quando algo acontece, como uma parada marcada como entregue.** Seu sistema confere a assinatura e busca o que precisa com uma [chave de acesso](./access-keys.md). Você adiciona endereços em [Outros apps](https://waylock.aoneahsan.com/account/apps), em **Webhooks**.

## Adicionar um endereço {/* #adding-an-address */}

1. Escolha **Adicionar um endereço**.
2. Digite um endereço `https://` completo, na porta 443 ou 8443, sem usuário nem senha dentro dele, como `https://hooks.your-depot.co.uk/waylock`.
3. Adicione uma observação, se quiser, e em **Enviar quando** escolha pelo menos um evento.
4. Deixe **Incluir o que foi escrito** desligado, a menos que seu sistema precise dos poucos valores que isso acrescenta (veja [abaixo](#include-what-was-written)).
5. Copie o segredo de assinatura. Ele começa com `whsec_` e, como uma chave, só aparece de novo nos dez minutos seguintes a um login.

O Waylock só envia para endereços públicos. Um endereço dentro de uma rede privada, nos domínios do próprio Waylock ou no Supabase é recusado.

## Como é uma mensagem {/* #what-a-message-looks-like */}

Cada mensagem é um `POST` com um corpo JSON:

```http
POST /waylock HTTP/1.1
Host: hooks.your-depot.co.uk
Content-Type: application/json
User-Agent: Waylock-Webhooks/1.0
webhook-id: msg_5f0c9e2a7d4b4c1e9a3f6b8d2e1c0a97
webhook-timestamp: 1795262340
webhook-signature: v1,8tC2E4IKZaHvrmiNT9dVPWEs66ahjoxXaNmcQiUv9nk=

{"type":"stop.delivered","timestamp":"2026-11-21T11:59:00.412Z","data":{"id":"0b9d4f6e-3c2a-4e71-8f5d-9a1b2c3d4e5f","kind":"stop","occurred_at":"2026-11-21T11:59:00.412Z"}}
```

`data` leva o `id` do registro, o `kind` dele e `occurred_at`. Nada mais, a menos que você marque **Incluir o que foi escrito**. As coordenadas nunca vão numa mensagem, com ou sem essa caixa.

`webhook-id` continua o mesmo em cada nova tentativa e quando você escolhe **Enviar de novo**, para que seu sistema possa ignorar uma cópia que já tem.

## Eventos {/* #events */}

| Evento | Enviado quando | `data.kind` | `data.id` é |
|---|---|---|---|
| `place.saved` | Um lugar é salvo | `place` | o lugar |
| `place.updated` | Um lugar salvo muda | `place` | o lugar |
| `place.removed` | Um lugar salvo é excluído | `place` | o lugar |
| `route.planned` | Um plano de rota é criado | `route` | o plano de rota |
| `route.started` | Um plano de rota é iniciado (`status` vira `active`) | `route` | o plano de rota |
| `route.updated` | Qualquer outra coisa num plano de rota muda, inclusive quando ele é arquivado | `route` | o plano de rota |
| `route.finished` | Um plano de rota é terminado (`status` vira `completed`) | `route` | o plano de rota |
| `route.deleted` | Um plano de rota é excluído | `route` | o plano de rota |
| `stop.delivered` | Uma parada pendente é marcada como entregue | `stop` | a parada |
| `stop.failed` | Uma parada pendente é marcada como não entregue | `stop` | a parada |
| `stop.skipped` | Uma parada pendente é pulada | `stop` | a parada |
| `household.member_joined` | Alguém entra no seu grupo da família, ou você entra em um | `household` | o grupo da família |
| `household.member_left` | Alguém sai do seu grupo da família, ou você sai de um | `household` | o grupo da família |
| `plan.changed` | Seu plano muda | `plan` | o registro do plano |
| `webhook.test` | Você escolhe **Enviar um teste** | | |

Os eventos são enviados por mudanças feitas em qualquer lugar: no app, no site, por uma chave ou por um assistente. Um evento do grupo da família vai para o proprietário do grupo e para a pessoa de quem ele trata, e nunca diz quem entrou ou saiu.

Uma mensagem enxuta, como todo evento envia por padrão:

```json
{"type":"route.started","timestamp":"2026-11-21T06:52:17.204Z","data":{"id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","kind":"route","occurred_at":"2026-11-21T06:52:17.204Z"}}
```

```json
{"type":"household.member_joined","timestamp":"2026-11-21T18:03:41.930Z","data":{"id":"e71a4c9b-0d2f-4b86-a3e5-9c1d7f2b6a04","kind":"household","occurred_at":"2026-11-21T18:03:41.930Z"}}
```

```json
{"type":"plan.changed","timestamp":"2026-11-21T09:15:02.118Z","data":{"id":"3b8e1f5a-6c2d-4a97-b0e4-d5f9a2c7e183","kind":"plan","occurred_at":"2026-11-21T09:15:02.118Z"}}
```

A mensagem de teste:

```json
{"type":"webhook.test","timestamp":"2026-11-21T10:30:00.000Z","data":{"message":"Test event"}}
```

### Incluir o que foi escrito {/* #include-what-was-written */}

Com a caixa marcada para um endereço, as mensagens dele acrescentam alguns valores:

| Parte | O que acrescenta |
|---|---|
| Lugares | `label` |
| Planos de rota | `route_kind` (`simple`, `delivery` ou `trip`) e `status` |
| Paradas | `plan_id`, `seq` e `status` |
| Grupos da família, plano | Nada |

```json
{"type":"stop.failed","timestamp":"2026-11-21T12:41:09.655Z","data":{"id":"c3e8b1a0-7d2f-4a59-8b6e-0f1d9c2a4e37","kind":"stop","occurred_at":"2026-11-21T12:41:09.655Z","plan_id":"6a1f0d3e-2b4c-4e8a-9f7d-c5b3a1e09d24","seq":4,"status":"failed"}}
```

```json
{"type":"place.saved","timestamp":"2026-11-21T08:02:33.071Z","data":{"id":"9e2b6d41-0c7a-4f38-b5e1-3a8d2f6c9b70","kind":"place","occurred_at":"2026-11-21T08:02:33.071Z","label":"Depot gate B"}}
```

Nunca coordenadas, IDs de lugares do Google, pontos de partida ou de chegada, as posições mantidas de uma parada, observações de encomendas ou fotos, um e-mail ou o nome de outra pessoa. Para qualquer coisa além disso, busque o registro com uma chave.

## Conferir a assinatura {/* #checking-the-signature */}

O Waylock assina cada mensagem no padrão <NewTabLink href="https://www.standardwebhooks.com/" rel="noopener noreferrer nofollow">Standard Webhooks</NewTabLink>. O texto assinado é `webhook-id`, um ponto, `webhook-timestamp`, um ponto e o corpo bruto, exatamente como recebido. A assinatura é o HMAC-SHA256 desse texto, com a parte do seu segredo depois de `whsec_`, decodificada de base64, como chave; o resultado é codificado em base64 e recebe o prefixo `v1,`. `webhook-signature` pode trazer mais de uma, separadas por espaços, enquanto um segredo está sendo substituído; aceite a mensagem se qualquer uma conferir.

Confira o corpo bruto, nunca um JSON que você interpretou e escreveu de novo, e recuse um horário a mais de cinco minutos de agora.

### Node {/* #node */}

```js
import {createHmac, timingSafeEqual} from 'node:crypto';

/** True when a Waylock delivery is genuine and recent. `rawBody` is the exact text received. */
export function verifyWaylock(rawBody, headers, secret, now = Math.floor(Date.now() / 1000)) {
  const id = headers['webhook-id'];
  const timestamp = headers['webhook-timestamp'];
  const signatures = headers['webhook-signature'];
  if (!id || !timestamp || !signatures) return false;
  if (Math.abs(now - Number(timestamp)) > 300) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${rawBody}`).digest();
  return signatures.split(' ').some(part => {
    const [version, value] = part.split(',');
    if (version !== 'v1' || !value) return false;
    const given = Buffer.from(value, 'base64');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
```

### Python {/* #python */}

```python
import base64, hashlib, hmac, time

def verify_waylock(raw_body: bytes, headers, secret: str, now=None) -> bool:
    """True when a Waylock delivery is genuine and recent. raw_body is the exact bytes received."""
    msg_id = headers.get("webhook-id")
    timestamp = headers.get("webhook-timestamp")
    signatures = headers.get("webhook-signature")
    if not msg_id or not timestamp or not signatures:
        return False
    now = int(time.time()) if now is None else now
    if abs(now - int(timestamp)) > 300:
        return False
    key = base64.b64decode(secret.removeprefix("whsec_"))
    signed = f"{msg_id}.{timestamp}.".encode() + raw_body
    expected = base64.b64encode(hmac.new(key, signed, hashlib.sha256).digest()).decode()
    for part in signatures.split(" "):
        version, _, value = part.partition(",")
        if version == "v1" and hmac.compare_digest(value, expected):
            return True
    return False
```

### Uma mensagem para testar {/* #a-message-to-test-against */}

As duas funções acima retornam verdadeiro para a [mensagem mostrada antes](#what-a-message-looks-like), com `now` definido como `1795262340`, e este segredo de exemplo:

```text
whsec_d2F5bG9jay1kb2NzLXNhbXBsZS1zaWduaW5nLXNlY3JldC0zMmIh
```

Ele não assina nada real. Mude um caractere do corpo, e as duas retornam falso.

## Respostas e novas tentativas {/* #answering-and-retries */}

Responda com qualquer `2xx` em até 10 segundos. Qualquer outra coisa, ou nenhuma resposta, é uma tentativa com falha. O Waylock tenta de novo depois de 5 segundos, 5 minutos, 30 minutos, 2 horas, 5 horas, 10 horas e 10 horas: oito tentativas ao todo, em pouco mais de 27 horas. Responda `410 Gone`, e o Waylock desliga o endereço na hora.

Um endereço que continua falhando por cinco dias é desligado pelo Waylock. A linha dele mostra **Desligado pelo Waylock**; corrija o endereço e escolha **Ligar de novo**.

O **Registro de envios** de cada endereço mostra todas as mensagens, a resposta e o número da tentativa, com o horário da próxima. **Enviar de novo** reenvia uma com o mesmo `webhook-id`.

## Substituir o segredo {/* #replacing-the-secret */}

Escolha **Substituir segredo**. Nas 24 horas seguintes, cada mensagem leva duas assinaturas, uma de cada segredo, para que seu sistema possa trocar sem perder nenhuma mensagem. Depois disso, só o novo segredo assina.

## Pausar ou remover um endereço {/* #pausing-or-removing-an-address */}

- **Pausar** interrompe os envios. Nada é enviado nem fica na fila durante a pausa. **Ligar de novo** envia os novos eventos a partir dali.
- **Remover**, pressionado duas vezes, exclui o endereço. Nada mais é enviado para ele.

O Grátis permite 3 endereços de webhook ao mesmo tempo, o Pro 20 e o Família 40.
