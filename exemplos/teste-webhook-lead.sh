#!/usr/bin/env bash
# Envia um lead de teste para o workflow 01.
# Troque a URL pela "Test URL" ou "Production URL" do nó Webhook no seu n8n.
URL="${1:-http://localhost:5678/webhook-test/novo-lead}"

curl -X POST "$URL" \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Ana Souza",
    "email": "ana@exemplo.com",
    "telefone": "(11) 99999-0000",
    "empresa": "Clínica Bem Viver",
    "interesse": "Atendimento automático no WhatsApp",
    "orcamento": "Acima de R$ 5.000",
    "mensagem": "Somos 3 unidades e queremos automatizar agendamentos ainda este mês. Sou a sócia responsável."
  }'
