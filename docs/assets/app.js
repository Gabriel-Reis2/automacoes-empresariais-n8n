/* Automações Empresariais com n8n - página interativa
   O diagrama é desenhado a partir dos JSON reais (assets/workflows-data.js). */
(function () {
  'use strict';

  const WFS = window.WORKFLOWS || [];
  const SVGNS = 'http://www.w3.org/2000/svg';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- textos de cada workflow (mesma ordem dos arquivos) ---------- */
  const META = [
    {
      icon: '🎯', short: 'Leads com IA',
      desc: 'Formulário do site → IA qualifica (BANT) → CRM no Sheets → alerta ao vendedor quando o lead é quente.',
      problema: 'O comercial perde tempo lendo todos os contatos do site e demora a responder os leads que realmente vão comprar.',
      resultado: ['Resposta ao lead quente em minutos, não em dias', 'CRM preenchido sem digitação', 'Nota de 0 a 100 e próxima ação sugerida pela IA'],
      tech: ['Webhook', 'Agente de IA', 'Groq · Llama 3.3 70B', 'Saída JSON estruturada', 'Google Sheets', 'Gmail'],
      creds: ['Groq API', 'Google Sheets OAuth2', 'Gmail OAuth2'],
      run: [
        ['Webhook - Formulário do Site', 'POST /novo-lead recebido: "Ana Souza - Clínica Bem Viver"'],
        ['Normalizar Dados', 'E-mail em minúsculas, telefone só com números, data 15/12 09:42'],
        ['Agente Qualificador', 'IA avaliou BANT: orçamento ✓, decisora ✓, necessidade ✓, prazo este mês ✓'],
        ['Juntar Lead + Análise', '{ classificacao: "quente", score: 88 }'],
        ['Salvar no CRM (Sheets)', 'Linha adicionada na planilha de leads'],
        ['Lead Quente?', 'Condição verdadeira → segue para o alerta'],
        ['Avisar Vendedor (Gmail)', 'E-mail "🔥 Lead quente: Ana Souza (88/100)" enviado'],
        ['Responder ao Site', 'HTTP 200 { ok: true } devolvido ao formulário'],
      ],
    },
    {
      icon: '💬', short: 'WhatsApp com IA',
      desc: 'Mensagem no WhatsApp → filtro → agente com memória responde → transfere para humano quando precisa.',
      problema: 'Clientes mandam as mesmas perguntas o dia todo e ficam sem resposta fora do horário comercial.',
      resultado: ['Atendimento 24h com respostas consistentes', 'Memória das últimas 10 mensagens por cliente', 'Transferência para atendente registrada na planilha'],
      tech: ['Evolution API', 'Webhook', 'Agente de IA', 'Memória de conversa', 'HTTP Request', 'Google Sheets'],
      creds: ['Groq API', 'Header Auth (apikey da Evolution API)', 'Google Sheets OAuth2', 'Variáveis EVOLUTION_URL e EVOLUTION_INSTANCE'],
      run: [
        ['Webhook - Evolution API', 'Mensagem de 5511999990000: "Vocês abrem no sábado?"'],
        ['Extrair Mensagem', 'telefone, nome "Carlos", texto, de_mim=false, grupo=false'],
        ['É Mensagem de Cliente?', 'Não é grupo nem mensagem própria → responder'],
        ['Agente de Atendimento', 'IA (com histórico do Carlos): "Abrimos sim! Sábado das 9h às 13h 😊"'],
        ['Enviar Resposta (Evolution API)', 'POST /message/sendText → entregue no WhatsApp'],
        ['Precisa de Humano?', 'Sem #HUMANO na resposta → fim do fluxo'],
      ],
    },
    {
      icon: '📊', short: 'Relatório Executivo',
      desc: 'Todo dia às 8h: lê vendas → calcula KPIs → IA escreve a análise → e-mail HTML para a diretoria.',
      problema: 'Alguém precisa montar planilha e relatório de vendas todo dia de manhã, e a diretoria recebe tarde.',
      resultado: ['Relatório na caixa de entrada antes do expediente', 'Faturamento, ticket médio, variação e rankings', 'Análise em linguagem de negócio, sem inventar números'],
      tech: ['Schedule Trigger', 'Google Sheets', 'Code (JavaScript)', 'Cadeia LLM', 'Groq', 'Gmail'],
      creds: ['Google Sheets OAuth2', 'Groq API', 'Gmail OAuth2'],
      run: [
        ['Todo Dia às 8h', 'Cron 0 8 * * 1-6 disparou'],
        ['Ler Vendas (Sheets)', '312 linhas lidas da planilha de vendas'],
        ['Calcular KPIs', 'Faturamento R$ 18.430,00 · 47 pedidos · ticket R$ 392,13 · +12,4%'],
        ['Analista de Negócios (IA)', 'Análise: "Dia forte puxado pelo Plano Pro; atenção à queda em acessórios..."'],
        ['Enviar para Diretoria (Gmail)', 'E-mail "📊 Relatório de vendas - 14/12/2026" enviado'],
      ],
    },
    {
      icon: '💰', short: 'Cobrança',
      desc: 'Dias úteis às 9h: lê faturas → classifica por vencimento → lembrete, aviso de atraso ou alerta ao financeiro.',
      problema: 'Faturas vencem sem lembrete e o financeiro só percebe a inadimplência no fim do mês.',
      resultado: ['Lembrete automático 3 dias antes do vencimento', 'Aviso educado para atrasos de até 15 dias', 'Escalonamento para o financeiro acima de 15 dias'],
      tech: ['Schedule Trigger', 'Google Sheets', 'Code (Luxon)', 'Switch', 'Gmail'],
      creds: ['Google Sheets OAuth2', 'Gmail OAuth2'],
      run: [
        ['Dias Úteis às 9h', 'Cron 0 9 * * 1-5 disparou'],
        ['Ler Faturas (Sheets)', '86 faturas lidas'],
        ['Classificar Faturas', '3 avisos hoje: 1 lembrete, 1 atraso, 1 financeiro'],
        ['Tipo de Aviso', 'Separou as faturas nas 3 saídas'],
        ['Lembrete Amigável', 'Para Mercado Sol: fatura NF-1042 vence em 18/12'],
        ['Aviso de Atraso', 'Para Studio Ritmo: NF-0998 em aberto há 6 dias'],
        ['Alertar Financeiro', 'Inadimplência: Auto Peças Lima, 22 dias'],
        ['Unir Envios', '3 envios concluídos'],
        ['Atualizar Último Contato', 'Planilha atualizada (status e último contato)'],
      ],
    },
    {
      icon: '🚨', short: 'Monitor de Erros',
      desc: 'Qualquer workflow falhou → alerta no Telegram com o nó, o erro e o link da execução.',
      problema: 'Uma automação quebra em silêncio (credencial expirada, API fora do ar) e ninguém percebe por dias.',
      resultado: ['Alerta em segundos no celular', 'Mostra qual nó falhou e por quê', 'Link direto para a execução no n8n'],
      tech: ['Error Trigger', 'Telegram'],
      creds: ['Telegram Bot API', 'Variável TELEGRAM_CHAT_ID'],
      run: [
        ['Quando um Workflow Falhar', 'Falha em "03 - Relatório Executivo Diário de Vendas"'],
        ['Alerta no Telegram', '🚨 Nó "Ler Vendas (Sheets)": credencial expirada → enviado ao grupo'],
      ],
    },
  ];

  /* ---------- classificação visual dos nós ---------- */
  const TYPE_INFO = {
    'n8n-nodes-base.webhook': ['🔗', 'trigger', 'Webhook'],
    'n8n-nodes-base.scheduleTrigger': ['⏰', 'trigger', 'Agendamento'],
    'n8n-nodes-base.errorTrigger': ['⚠️', 'trigger', 'Error Trigger'],
    'n8n-nodes-base.formTrigger': ['📝', 'trigger', 'Formulário'],
    '@n8n/n8n-nodes-langchain.agent': ['🤖', 'ai', 'Agente de IA'],
    '@n8n/n8n-nodes-langchain.chainLlm': ['🧠', 'ai', 'Cadeia LLM'],
    '@n8n/n8n-nodes-langchain.lmChatGroq': ['⚡', 'ai', 'Modelo Groq'],
    '@n8n/n8n-nodes-langchain.memoryBufferWindow': ['💾', 'ai', 'Memória'],
    '@n8n/n8n-nodes-langchain.outputParserStructured': ['{ }', 'ai', 'Parser JSON'],
    'n8n-nodes-base.googleSheets': ['📗', 'app', 'Google Sheets'],
    'n8n-nodes-base.gmail': ['✉️', 'app', 'Gmail'],
    'n8n-nodes-base.telegram': ['✈️', 'app', 'Telegram'],
    'n8n-nodes-base.httpRequest': ['🌐', 'app', 'HTTP Request'],
    'n8n-nodes-base.respondToWebhook': ['↩️', 'app', 'Resposta HTTP'],
    'n8n-nodes-base.set': ['✏️', 'logic', 'Editar campos'],
    'n8n-nodes-base.if': ['🔀', 'logic', 'Condição (If)'],
    'n8n-nodes-base.switch': ['🚦', 'logic', 'Switch'],
    'n8n-nodes-base.code': ['</>', 'logic', 'Código JS'],
    'n8n-nodes-base.noOp': ['⏺', 'logic', 'Junção'],
  };
  const COLORS = { trigger: '#22c55e', ai: '#a855f7', app: '#3b82f6', logic: '#ffaa00' };
  const info = (t) => TYPE_INFO[t] || ['⚙️', 'logic', t.split('.').pop()];
  const isSub = (t) => /lmChat|memory|outputParser/.test(t);

  /* ---------- estatísticas do topo ---------- */
  function countUp(el, to) {
    if (reduced) { el.textContent = to; return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 1200);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const allNodes = WFS.flatMap((w) => w.nodes.filter((n) => n.type !== 'n8n-nodes-base.stickyNote'));
  const statEls = { workflows: WFS.length, nodes: allNodes.length,
    ai: allNodes.filter((n) => /langchain\.(agent|chainLlm)/.test(n.type)).length };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      Object.entries(statEls).forEach(([k, v]) => countUp($(`[data-stat="${k}"]`), v));
      io.disconnect();
    });
  });
  io.observe($('#stats'));

  /* ---------- abas ---------- */
  let current = 0;
  let running = false;
  const tabs = $('#tabs');
  WFS.forEach((wf, i) => {
    const b = document.createElement('button');
    b.className = 'tab';
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.innerHTML = `<span class="num">0${i + 1}</span>${META[i].icon} ${esc(META[i].short)}`;
    b.addEventListener('click', () => { if (!running) select(i); });
    tabs.appendChild(b);
  });

  $$('.side-tab').forEach((b) => b.addEventListener('click', () => showSide(b.dataset.side)));
  function showSide(name) {
    $$('.side-tab').forEach((x) => x.classList.toggle('active', x.dataset.side === name));
    $$('.side-panel').forEach((x) => x.classList.toggle('active', x.id === 'side-' + name));
  }

  /* ---------- desenho do diagrama ---------- */
  const BOX = 76, R = 30, SX = 0.74; // SX comprime o eixo X para caber na tela
  let edgeMap = {};
  let nodeEls = {};
  let wfNodes = {};

  function el(tag, attrs, parent) {
    const e = document.createElementNS(SVGNS, tag);
    Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v));
    if (parent) parent.appendChild(e);
    return e;
  }

  function wrap(text, max) {
    const words = text.split(' ');
    const lines = [''];
    words.forEach((w) => {
      const cur = lines[lines.length - 1];
      if ((cur + ' ' + w).trim().length > max && cur) lines.push(w);
      else lines[lines.length - 1] = (cur + ' ' + w).trim();
    });
    return lines.slice(0, 3);
  }

  function geom(n) {
    const x = n.position[0] * SX, y = n.position[1];
    const sub = isSub(n.type);
    return { x, y, cx: x + BOX / 2, cy: y + BOX / 2, sub };
  }

  function outPort(g, idx, total) {
    if (total <= 1) return [g.x + BOX, g.cy];
    const gap = BOX / (total + 1);
    return [g.x + BOX, g.y + gap * (idx + 1)];
  }

  function draw(wf) {
    const svg = $('#canvas');
    svg.innerHTML = '';
    edgeMap = {}; nodeEls = {}; wfNodes = {};
    const nodes = wf.nodes.filter((n) => n.type !== 'n8n-nodes-base.stickyNote');
    nodes.forEach((n) => { wfNodes[n.name] = n; });

    const xs = nodes.map((n) => geom(n).x);
    const ys = nodes.map((n) => geom(n).y);
    const minX = Math.min(...xs) - 60, maxX = Math.max(...xs) + BOX + 60;
    const minY = Math.min(...ys) - 50, maxY = Math.max(...ys) + BOX + 70;
    svg.setAttribute('viewBox', `${minX} ${minY} ${maxX - minX} ${maxY - minY}`);

    const gEdges = el('g', {}, svg);
    const gNodes = el('g', {}, svg);

    // conexões
    Object.entries(wf.connections).forEach(([from, kinds]) => {
      Object.entries(kinds).forEach(([kind, outs]) => {
        outs.forEach((targets, idx) => {
          targets.forEach((t) => {
            const a = geom(wfNodes[from]), b = geom(wfNodes[t.node]);
            let d, labelPos = null;
            if (kind === 'main') {
              const [x1, y1] = outPort(a, idx, outs.length);
              const x2 = b.x, y2 = b.cy;
              const dx = Math.max(40, (x2 - x1) / 2);
              d = `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
              if (outs.length > 1) labelPos = true;
            } else {
              const x1 = a.cx, y1 = a.cy - R, x2 = b.cx, y2 = b.y + BOX;
              d = `M${x1},${y1} C${x1},${y1 - 50} ${x2},${y2 + 50} ${x2},${y2}`;
            }
            const p = el('path', { d, class: 'edge' + (kind === 'main' ? '' : ' ai') }, gEdges);
            edgeMap[`${from}->${t.node}`] = p;
            if (labelPos) {
              const n = wfNodes[from];
              let label = '';
              if (n.type.endsWith('.if')) label = idx === 0 ? 'sim' : 'não';
              else if (n.type.endsWith('.switch')) label = n.parameters.rules.values[idx].outputKey;
              const pt = p.getPointAtLength(p.getTotalLength() * 0.55);
              const tx = el('text', { x: pt.x, y: pt.y - 6, class: 'edge-label', 'text-anchor': 'middle', 'paint-order': 'stroke', stroke: '#0c0c10', 'stroke-width': 5 }, gEdges);
              tx.textContent = label;
            }
          });
        });
      });
    });

    // nós
    nodes.forEach((n) => {
      const g = geom(n);
      const [icon, cat] = info(n.type);
      const color = COLORS[cat];
      const grp = el('g', { class: 'node', tabindex: 0, role: 'button', 'aria-label': n.name }, gNodes);
      if (g.sub) {
        el('circle', { cx: g.cx, cy: g.cy, r: R, class: 'box' }, grp);
        el('circle', { cx: g.cx, cy: g.cy, r: R - 6, fill: 'none', stroke: color, 'stroke-opacity': .35 }, grp);
      } else {
        el('rect', { x: g.x, y: g.y, width: BOX, height: BOX, rx: 14, class: 'box' }, grp);
        el('rect', { x: g.x, y: g.y + 14, width: 4, height: BOX - 28, fill: color, class: 'bar' }, grp);
        if (cat === 'trigger') el('path', { d: `M${g.x - 10},${g.cy - 8} L${g.x - 2},${g.cy} L${g.x - 10},${g.cy + 8}`, fill: 'none', stroke: color, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, grp);
      }
      const ic = el('text', { x: g.cx, y: g.cy + 1, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'icon' }, grp);
      ic.textContent = icon;
      if (icon.length > 2) { ic.setAttribute('style', `font-size:15px;font-family:Consolas,monospace;font-weight:700;fill:${color}`); }
      const lines = wrap(n.name, g.sub ? 14 : 16);
      const baseY = (g.sub ? g.cy + R : g.y + BOX) + 18;
      lines.forEach((ln, i) => {
        const t = el('text', { x: g.cx, y: baseY + i * 15, 'text-anchor': 'middle', 'paint-order': 'stroke', stroke: '#000', 'stroke-width': 4 }, grp);
        t.textContent = ln;
      });
      const badge = el('g', { class: 'check-badge' }, grp);
      el('circle', { cx: g.sub ? g.cx + R - 4 : g.x + BOX - 4, cy: g.sub ? g.cy - R + 4 : g.y + 4, r: 9, fill: '#22c55e' }, badge);
      const ck = el('text', { x: g.sub ? g.cx + R - 4 : g.x + BOX - 4, y: (g.sub ? g.cy - R + 4 : g.y + 4) + 1, 'text-anchor': 'middle', 'dominant-baseline': 'middle', style: 'font-size:11px;font-weight:700;fill:#000' }, badge);
      ck.textContent = '✓';

      const open = () => { selectNode(n.name); };
      grp.addEventListener('click', open);
      grp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      nodeEls[n.name] = grp;
    });
  }

  /* ---------- painel do nó ---------- */
  function summarizeParams(n) {
    const p = n.parameters || {};
    const rows = [];
    if (p.httpMethod) rows.push(['Método', `${p.httpMethod} /${p.path}`]);
    if (p.rule && p.rule.interval) rows.push(['Agenda', p.rule.interval.map((r) => r.expression).join(', ')]);
    if (p.model) rows.push(['Modelo', p.model]);
    if (p.options && p.options.temperature !== undefined) rows.push(['Temperatura', p.options.temperature]);
    if (p.contextWindowLength) rows.push(['Memória', `${p.contextWindowLength} mensagens por telefone`]);
    if (p.operation) rows.push(['Operação', p.operation]);
    if (p.documentId) rows.push(['Planilha', p.documentId.value]);
    if (p.sendTo) rows.push(['Para', p.sendTo]);
    if (p.subject) rows.push(['Assunto', p.subject.replace(/^=/, '')]);
    if (p.url) rows.push(['URL', p.url.replace(/^=/, '')]);
    if (p.chatId) rows.push(['Chat', p.chatId.replace(/^=/, '')]);
    if (p.assignments) rows.push(['Campos', p.assignments.assignments.map((a) => a.name).join(', ')]);
    if (p.conditions) rows.push(['Regra', p.conditions.conditions.map((c) => `${c.leftValue.replace(/^=/, '')} ${c.operator.operation} ${c.rightValue}`).join(' E ')]);
    if (p.rules) rows.push(['Saídas', p.rules.values.map((v) => v.outputKey).join(' · ')]);
    return rows;
  }

  function selectNode(name) {
    const n = wfNodes[name];
    Object.values(nodeEls).forEach((g) => g.classList.remove('sel'));
    nodeEls[name].classList.add('sel');
    const [icon, cat, label] = info(n.type);
    const p = n.parameters || {};
    let html = `<h4>${icon.length > 2 ? '' : icon + ' '}${esc(n.name)}</h4>
      <div class="chips" style="margin-bottom:12px"><span class="chip" style="color:${COLORS[cat]};border-color:${COLORS[cat]}55">${esc(label)}</span><span class="chip">v${n.typeVersion}</span></div>
      <dl class="kv">${summarizeParams(n).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
    const prompt = (p.options && p.options.systemMessage) || p.text;
    if (prompt) html += `<h4>Prompt</h4><pre class="code">${esc(prompt.replace(/^=/, ''))}</pre>`;
    if (p.jsonSchemaExample) html += `<h4>Formato da resposta</h4><pre class="code">${esc(p.jsonSchemaExample)}</pre>`;
    if (p.jsCode) html += `<h4>Código</h4><pre class="code">${esc(p.jsCode)}</pre>`;
    if (p.jsonBody) html += `<h4>Corpo da requisição</h4><pre class="code">${esc(p.jsonBody.replace(/^=/, ''))}</pre>`;
    if (p.message && !prompt) html += `<h4>Mensagem</h4><pre class="code">${esc(p.message.replace(/^=/, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())}</pre>`;
    $('#side-node').innerHTML = html;
    showSide('node');
  }

  /* ---------- seleção do workflow ---------- */
  function select(i) {
    current = i;
    const wf = WFS[i], m = META[i];
    $$('.tab').forEach((t, j) => { t.classList.toggle('active', j === i); t.setAttribute('aria-selected', j === i); });
    $('#wf-title').textContent = wf.name;
    $('#wf-desc').textContent = m.desc;
    const dl = $('#btn-download');
    if (dl.dataset.url) URL.revokeObjectURL(dl.dataset.url);
    const blob = new Blob([JSON.stringify(wf.raw, null, 2) + '\n'], { type: 'application/json' });
    dl.dataset.url = URL.createObjectURL(blob);
    dl.href = dl.dataset.url;
    dl.setAttribute('download', wf.file);
    $('#side-info').innerHTML = `
      <h4>Problema</h4><p class="muted">${esc(m.problema)}</p>
      <h4>Resultado</h4><ul>${m.resultado.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
      <h4>Tecnologias</h4><div class="chips">${m.tech.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>
      <h4>Você vai precisar de</h4><ul>${m.creds.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`;
    $('#side-node').innerHTML = '<p class="muted">Clique em um nó do diagrama para ver os detalhes.</p>';
    $('#side-log').innerHTML = '<p class="muted">Clique em <b>Simular execução</b> para ver o passo a passo.</p>';
    showSide('info');
    draw(wf);
  }

  /* ---------- simulação ---------- */
  function subNodesOf(name) {
    const wf = WFS[current];
    return Object.entries(wf.connections)
      .filter(([, kinds]) => Object.entries(kinds).some(([k, outs]) => k !== 'main' && outs.some((o) => o.some((t) => t.node === name))))
      .map(([from]) => from);
  }

  async function travel(path) {
    if (reduced || !path) return;
    const svg = $('#canvas');
    const dot = el('circle', { r: 6, class: 'pulse' }, svg);
    const len = path.getTotalLength();
    const t0 = performance.now(), dur = 450;
    await new Promise((res) => {
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        const pt = path.getPointAtLength(len * k);
        dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
        if (k < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
    dot.remove();
  }

  async function runSim() {
    if (running) return;
    running = true;
    const btn = $('#btn-run');
    btn.disabled = true;
    btn.textContent = '⏳ Executando...';
    Object.values(nodeEls).forEach((g) => g.classList.remove('running', 'done', 'sel'));
    Object.values(edgeMap).forEach((p) => p.classList.remove('lit'));
    const log = $('#side-log');
    log.innerHTML = '';
    showSide('log');
    const steps = META[current].run;
    const start = performance.now();
    const done = new Set();
    for (let i = 0; i < steps.length; i++) {
      const [name, msg] = steps[i];
      // acende a conexão a partir de qualquer nó já executado
      const prev = [...done].reverse().find((d) => edgeMap[`${d}->${name}`]);
      if (prev) { edgeMap[`${prev}->${name}`].classList.add('lit'); await travel(edgeMap[`${prev}->${name}`]); }
      const subs = subNodesOf(name);
      [name, ...subs].forEach((s) => nodeEls[s] && nodeEls[s].classList.add('running'));
      subs.forEach((s) => edgeMap[`${s}->${name}`] && edgeMap[`${s}->${name}`].classList.add('lit'));
      await sleep(reduced ? 50 : (subs.length ? 900 : 450));
      [name, ...subs].forEach((s) => { if (nodeEls[s]) { nodeEls[s].classList.remove('running'); nodeEls[s].classList.add('done'); } });
      done.add(name);
      const secs = ((performance.now() - start) / 1000).toFixed(2);
      const line = document.createElement('div');
      line.className = 'log-line';
      line.innerHTML = `<span class="t">${secs}s</span><span><b>${esc(name)}</b><br><span class="muted">${esc(msg)}</span></span>`;
      log.appendChild(line);
      log.scrollTop = log.scrollHeight;
    }
    const end = document.createElement('div');
    end.className = 'log-line';
    end.innerHTML = `<span class="t ok">OK</span><span class="ok">Execução concluída com sucesso (${steps.length} etapas).</span>`;
    log.appendChild(end);
    btn.disabled = false;
    btn.textContent = '↻ Simular de novo';
    running = false;
  }
  $('#btn-run').addEventListener('click', runSim);

  if (WFS.length) select(0);
  else $('#wf-title').textContent = 'Não foi possível carregar os workflows.';

  /* ---------- simulador de leads (regras BANT) ---------- */
  function scoreLead(d) {
    let s = 10;
    const motivos = [];
    const need = { chatbot: 25, crm: 22, relatorios: 20, duvida: 5 }[d.interesse];
    s += need;
    motivos.push(d.interesse === 'duvida' ? 'Necessidade ainda indefinida' : 'Necessidade clara de automação');
    const budget = { '': 0, baixo: 8, medio: 18, alto: 25 }[d.orcamento];
    s += budget;
    motivos.push(d.orcamento ? `Orçamento informado (${{ baixo: 'até R$ 1 mil', medio: 'R$ 1 a 5 mil', alto: 'acima de R$ 5 mil' }[d.orcamento]})` : 'Orçamento não informado');
    const time = { '': 0, trimestre: 10, urgente: 20 }[d.prazo];
    s += time;
    motivos.push(d.prazo === 'urgente' ? 'Urgência: quer começar este mês' : d.prazo ? 'Prazo de até 3 meses' : 'Sem prazo definido');
    if (d.decisor) { s += 12; motivos.push('Contato é o decisor'); }
    if (d.empresa) s += 3;
    if ((d.mensagem || '').trim().length > 40) { s += 5; motivos.push('Mensagem detalhada'); }
    s = Math.max(0, Math.min(100, s));
    const classe = s >= 70 ? 'quente' : s >= 40 ? 'morno' : 'frio';
    const acao = { quente: 'Ligar em até 1 hora e oferecer uma demonstração.', morno: 'Enviar material e agendar uma conversa nesta semana.', frio: 'Incluir na nutrição por e-mail com conteúdos educativos.' }[classe];
    return { s, classe, motivos, acao };
  }

  $('#lead-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const d = Object.fromEntries(fd.entries());
    d.decisor = fd.has('decisor');
    const btn = e.target.querySelector('button[type=submit]');
    btn.disabled = true;
    btn.textContent = 'Processando no fluxo...';
    const box = $('#sim-result');
    box.innerHTML = '<div class="sim-empty"><div class="pulse-ring"></div><p>O agente está avaliando o lead...</p></div>';
    await sleep(reduced ? 100 : 900);
    const r = scoreLead(d);
    const C = 2 * Math.PI * 50;
    const color = { quente: '#ff6d5a', morno: '#ffaa00', frio: '#3b82f6' }[r.classe];
    const nome = (d.nome || 'Lead').trim();
    const passos = [
      ['Webhook', 'recebeu o formulário'], ['Normalizar Dados', 'limpou e padronizou os campos'],
      ['Agente Qualificador', `nota ${r.s}/100, lead ${r.classe}`], ['Salvar no CRM', 'linha adicionada na planilha'],
      ['Lead Quente?', r.classe === 'quente' ? 'sim' : 'não'],
    ];
    if (r.classe === 'quente') passos.push(['Avisar Vendedor', 'e-mail enviado para vendas']);
    passos.push(['Responder ao Site', '"Recebemos seu contato!"']);
    box.innerHTML = `
      <div class="score-wrap">
        <svg class="gauge" viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="50"/><circle class="fg" cx="60" cy="60" r="50" stroke="${color}" stroke-dasharray="${C}" stroke-dashoffset="${C}"/><text x="60" y="62">${r.s}</text></svg>
        <div><span class="badge b-${r.classe}">Lead ${r.classe}</span>
          <p style="margin-top:8px"><b>${esc(nome)}</b>${d.empresa ? ' · ' + esc(d.empresa) : ''}</p>
          <p class="muted"><b>Próxima ação:</b> ${esc(r.acao)}</p></div>
      </div>
      <h4 style="font-family:var(--font-display);font-weight:500;color:var(--accent)">Por que essa nota</h4>
      <ul class="muted" style="padding-left:18px;font-size:.88rem">${r.motivos.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
      <h4 style="font-family:var(--font-display);font-weight:500;color:var(--accent);margin-top:14px">Caminho no workflow</h4>
      <ul class="path">${passos.map(([a, b], i) => `<li style="animation-delay:${i * 0.15}s"><b>${esc(a)}</b>: ${esc(b)}</li>`).join('')}</ul>`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      box.querySelector('.fg').setAttribute('stroke-dashoffset', C * (1 - r.s / 100));
    }));
    btn.disabled = false;
    btn.textContent = 'Enviar outro lead';
  });

  /* ---------- calculadora de economia ---------- */
  const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  function roi() {
    const h = +$('#r-horas').value, c = +$('#r-custo').value, p = +$('#r-pct').value / 100;
    $('#o-horas').textContent = h; $('#o-custo').textContent = c; $('#o-pct').textContent = Math.round(p * 100) + '%';
    const horasMes = h * 4.3 * p;
    $('#roi-h').textContent = Math.round(horasMes) + ' h';
    $('#roi-m').textContent = brl(horasMes * c);
    $('#roi-a').textContent = brl(horasMes * c * 12);
  }
  ['#r-horas', '#r-custo', '#r-pct'].forEach((s) => $(s).addEventListener('input', roi));
  roi();
})();
