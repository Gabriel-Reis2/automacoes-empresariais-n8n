# ⚙️ Automações Empresariais com n8n

Cinco workflows **n8n** prontos para importar, que tiram do time as tarefas repetitivas de uma empresa: qualificar leads com IA, atender clientes no WhatsApp, enviar o relatório executivo diário, cobrar faturas e avisar quando alguma automação falhar.

🔗 **Página interativa:** https://gabriel-reis2.github.io/automacoes-empresariais-n8n/
(explorador visual dos fluxos desenhado a partir dos JSON, simulação de execução, simulador de qualificação de leads e calculadora de economia)

![Explorador de workflows](docs/preview.png)

## 📦 Workflows

| # | Workflow | Gatilho | O que faz | Integrações |
|---|----------|---------|-----------|-------------|
| 01 | [Captação e Qualificação de Leads com IA](workflows/01-captacao-qualificacao-leads.json) | Webhook | Recebe o formulário do site, a IA classifica o lead pelo critério **BANT** (quente, morno ou frio, nota 0 a 100), grava no CRM e avisa o vendedor quando o lead é quente | Groq (Llama 3.3 70B), Google Sheets, Gmail |
| 02 | [Atendimento no WhatsApp com Agente de IA](workflows/02-atendimento-whatsapp-ia.json) | Webhook | Responde clientes no WhatsApp com um agente que **lembra a conversa** (10 últimas mensagens por telefone) e transfere para humano quando precisa | Evolution API, Groq, Google Sheets |
| 03 | [Relatório Executivo Diário de Vendas](workflows/03-relatorio-executivo-diario.json) | Agenda (8h, seg a sáb) | Lê as vendas, calcula **faturamento, ticket médio, variação e rankings** em JavaScript e envia e-mail HTML com análise escrita pela IA | Google Sheets, Groq, Gmail |
| 04 | [Lembretes de Cobrança e Contas a Receber](workflows/04-cobranca-contas-a-receber.json) | Agenda (9h, dias úteis) | Lembrete 3 dias antes do vencimento, aviso de atraso até 15 dias e alerta ao financeiro acima disso; atualiza a planilha | Google Sheets, Gmail |
| 05 | [Monitor de Erros dos Workflows](workflows/05-monitor-de-erros.json) | Error Trigger | Quando qualquer workflow falha, manda alerta no Telegram com o nó, o erro e o link da execução | Telegram |

## ⚙️ Como funciona (exemplo: workflow 01)

```
Webhook (formulário do site)
        │
Normalizar Dados (e-mail, telefone, data)
        │
Agente Qualificador ── Groq Chat Model (Llama 3.3 70B)
        │           └─ Structured Output Parser (JSON)
Juntar Lead + Análise
        │
Salvar no CRM (Google Sheets)
        │
   Lead Quente? ──sim──► Avisar Vendedor (Gmail) ──┐
        │                                           │
       não ─────────────────────────────────────► Responder ao Site
```

## 🛠️ Tecnologias

n8n · Agentes de IA (LangChain no n8n) · Groq · Llama 3.3 70B · Saída estruturada em JSON · Memória de conversa · Webhooks · APIs REST · Evolution API (WhatsApp) · Google Sheets · Gmail · Telegram · JavaScript (nó Code, Luxon)

## 🚀 Como usar

1. No n8n, vá em **Workflows → Import from File** e escolha um arquivo da pasta [`workflows/`](workflows/).
2. Crie suas credenciais no n8n e selecione nos nós:
   - **Groq**: chave em https://console.groq.com/keys
   - **Google Sheets OAuth2** e **Gmail OAuth2**
   - **Header Auth** com a `apikey` da sua Evolution API (workflow 02)
   - **Telegram** com o token do seu bot (workflow 05)
3. Nos nós do Google Sheets, troque `ID_DA_SUA_PLANILHA` pelo ID da sua planilha e escolha a aba. Os cabeçalhos esperados estão em [`exemplos/`](exemplos/).
4. Troque os e-mails de exemplo (`vendas@`, `diretoria@`, `financeiro@suaempresa.com.br`) pelos seus.
5. Para os workflows 02 e 05, crie as variáveis em **Settings → Variables**: `EVOLUTION_URL`, `EVOLUTION_INSTANCE` e `TELEGRAM_CHAT_ID` (ou escreva os valores direto nos nós).
6. No workflow 01, teste com [`exemplos/teste-webhook-lead.sh`](exemplos/teste-webhook-lead.sh) passando a URL do webhook.
7. Em cada workflow, abra **Settings → Error workflow** e escolha o **05 - Monitor de Erros**.
8. Ative os workflows.

> 🔐 Os arquivos não contêm chaves de API, IDs de credenciais nem links privados: tudo fica guardado nas credenciais do seu n8n.

## 📁 Estrutura

```
├── docs/                   # página interativa (GitHub Pages) e preview
│   ├── index.html
│   └── assets/             # estilo, script e dados da página
├── workflows/              # os 5 workflows n8n (.json)
├── exemplos/               # cabeçalhos das planilhas e teste do webhook
└── scripts/build_data.py   # atualiza docs/assets/workflows-data.js a partir de workflows/
```

Se editar um workflow, rode `python3 scripts/build_data.py .` para atualizar o diagrama da página.

## 🌐 Publicar a página

No repositório: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `/docs`**.

---

Desenvolvido por **Gabriel Reis** · [Portfólio](https://gabriel-reis2.github.io/portfolio-githubcel/) · [Agente Avaliador de Currículos](https://github.com/Gabriel-Reis2/Agente-Avaliador-de-Curriculos)
