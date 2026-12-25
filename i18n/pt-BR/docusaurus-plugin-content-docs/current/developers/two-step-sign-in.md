---
id: two-step-sign-in
title: Login em duas etapas no Waylock
description: "Ligue o login em duas etapas do Waylock no site ou no app, guarde os códigos de recuperação, lembre um dispositivo por sete dias e resolva a perda do celular."
sidebar_label: Login em duas etapas
sidebar_position: 6
slug: /developers/two-step-sign-in
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# Login em duas etapas

<GuideByline path="/guide/developers/two-step-sign-in/" />

**Depois do Google, o Waylock pede um código de seis dígitos de um app do seu celular; assim, quem tiver a sua senha do Google ainda não consegue abrir suas rotas.** É opcional para todos e grátis em todos os planos. Fica no site, em [Conta → Login em duas etapas](https://waylock.aoneahsan.com/account/security), e no app Android, em **Ajustes → Login em duas etapas**. Ligar num deles liga nos dois.

## Configurar {/* #setting-it-up */}

Qualquer app autenticador funciona: Google Authenticator, Microsoft Authenticator, 1Password, Aegis.

1. Escolha **Configurar duas etapas**.
2. Adicione o Waylock ao seu autenticador: escaneie o quadrado ou digite a chave se não conseguir escanear. No celular em que o Waylock está, **Abrir num app autenticador** entrega a chave direto.
3. Digite o código que ele mostra e escolha **Ligar duas etapas**.
4. Guarde seus dez códigos de recuperação. Copie os dez ou baixe como arquivo de texto e depois escolha **Já guardei**.

Cada código de recuperação funciona uma vez, se você perder o celular ou se ele for apagado. Esta é a única vez que o Waylock mostra os códigos, então guarde-os em algum lugar que não seja o celular.

## Entrar na conta {/* #signing-in */}

Entre com o Google como antes. O Waylock então pede o código do seu app autenticador. Os códigos mudam a cada 30 segundos; digite o que aparece agora. Depois de muitos códigos errados, o Waylock pede para você esperar e diz até quando.

## Lembrar um navegador ou celular por sete dias {/* #remembering-a-browser-or-phone-for-seven-days */}

Embaixo da caixa do código, **Lembrar este navegador por sete dias**, no site, ou **Lembrar este celular por sete dias**, no app, vem desmarcado. Marque, e esse navegador ou celular dispensa o código por sete dias e depois pede de novo. Usar o Waylock nesse período não estende os sete dias. Deixe desmarcado num computador ou celular compartilhado ou emprestado.

Um navegador ou celular lembrado nunca dispensa:

- O próprio Google.
- Mostrar de novo uma chave salva ou o segredo de assinatura de um webhook. Isso sempre pede um código novo.
- Permitir que um [assistente](./assistants.md) altere ou exclua qualquer coisa.
- A Administração, para a equipe do Waylock.

No site, o navegador é lembrado por um cookie que só o servidor do Waylock consegue ler. No Android, o celular guarda isso no armazenamento de chaves dele. Os dois aparecem em Login em duas etapas, em **Navegadores lembrados** e **Dispositivos lembrados**, onde **Esquecer** ou **Esquecer todos** faz com que peçam um código da próxima vez. Sair da conta também esquece aquele navegador ou celular.

**Logins recentes** lista onde sua conta está aberta, e **Sair em todos os outros lugares** encerra a sessão em todos os outros navegadores e dispositivos. No que você está usando, a conta continua aberta.

## Códigos de recuperação {/* #recovery-codes */}

Um código de recuperação tem dez caracteres com um hífen, como `abcde-23456`. Na tela do código, escolha **Usar um código de recuperação** e digite um. Ele abre sua conta uma vez e depois não vale mais. Enviamos um e-mail quando um é usado, e Login em duas etapas mostra quantos dos dez restam.

As duas etapas continuam ligadas depois de um código de recuperação. Para ter um novo conjunto, escolha **Gerar novos códigos de recuperação**; isso exige um login feito nos últimos dez minutos e um código, e o conjunto antigo para de funcionar assim que o novo é gerado.

## Se você perder o celular {/* #if-you-lose-your-phone */}

1. Entre com o Google e use um código de recuperação.
2. Em Login em duas etapas, escolha **Troquei de celular** em até dez minutos.
3. Adicione o Waylock ao autenticador do novo celular e digite o código que ele mostra.

O autenticador do celular antigo deixa de funcionar para o Waylock. Se o celular antigo ainda funcionar, você pode digitar um código dele em vez de um código de recuperação.

## Se você perder o celular e os códigos de recuperação {/* #if-you-lose-your-phone-and-your-recovery-codes */}

Escreva para o suporte em [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com).

**O que o suporte pode fazer:** depois que o suporte confirma que é você, alguém da administração do Waylock desliga as duas etapas na sua conta. Você passa a entrar só com o Google até configurar de novo, e enviamos um e-mail avisando. Cada redefinição fica registrada na auditoria com o motivo.

**O que o suporte não pode fazer:** ver ou enviar seus códigos de recuperação, ler suas chaves ou seus segredos de assinatura, configurar as duas etapas por você ou desligá-las para alguém sem conferir quem é.

## Desligar {/* #turning-it-off */}

Escolha **Desligar duas etapas** e digite um código. Os navegadores e dispositivos lembrados também são esquecidos.

Contas da equipe mantêm as duas etapas ligadas; se alguém da equipe ficou sem o celular, uma pessoa de nível mais alto da administração refaz a configuração na Administração. A Administração pede um código novo a cada login da equipe, mesmo num navegador lembrado.
