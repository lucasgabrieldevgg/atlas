/* Códex — app */
(function () {
  'use strict';

  const $ = (s, el) => (el || document).querySelector(s);
  const view = $('#view');
  const drawer = $('#drawer');
  const overlay = $('#overlay');

  const state = { q: '', domain: 'todos', origin: 'todos' };

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const byId = (id) => DATA.skills.find((s) => s.id === id);
  const domLabel = (d) => DATA.domains[d] || d;
  const originInfo = (o) => DATA.origins[o] || { label: o, short: o };

  /* ── mini markdown ─────────────────────────────── */
  function mdInline(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }
  function mdToHtml(md) {
    const lines = md.split('\n');
    let html = '', inCode = false, listType = null;
    const closeList = () => { if (listType) { html += `</${listType}>`; listType = null; } };
    for (const raw of lines) {
      const line = raw.trimEnd();
      if (/^ {4}/.test(raw)) {
        if (!inCode) { closeList(); html += '<pre>'; inCode = true; }
        html += esc(raw.replace(/^ {4}/, '')) + '\n';
        continue;
      }
      if (inCode) {
        if (!line.trim()) { html += '\n'; continue; } // linha em branco dentro do bloco
        html += '</pre>'; inCode = false;
      }
      if (!line.trim()) { closeList(); continue; }
      let m;
      if ((m = line.match(/^(#{1,3})\s+(.*)/))) {
        closeList();
        const lvl = m[1].length;
        html += `<h${lvl}>${mdInline(m[2])}</h${lvl}>`;
      } else if ((m = line.match(/^-\s+(.*)/))) {
        if (listType !== 'ul') { closeList(); html += '<ul>'; listType = 'ul'; }
        html += `<li>${mdInline(m[1])}</li>`;
      } else if ((m = line.match(/^\d+\.\s+(.*)/))) {
        if (listType !== 'ol') { closeList(); html += '<ol>'; listType = 'ol'; }
        html += `<li>${mdInline(m[1])}</li>`;
      } else {
        closeList();
        html += `<p>${mdInline(line)}</p>`;
      }
    }
    if (inCode) html += '</pre>';
    closeList();
    return html;
  }

  /* ── copy ──────────────────────────────────────── */
  function copyText(text, btn) {
    const done = () => {
      if (!btn) return;
      const old = btn.textContent;
      btn.textContent = 'copiado ✓';
      setTimeout(() => (btn.textContent = old), 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallback());
    } else fallback();
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }
  window._codexCopy = copyText;

  function codebox(code, label) {
    const id = 'cb' + Math.random().toString(36).slice(2, 8);
    setTimeout(() => {
      const b = document.getElementById(id);
      if (b) b.onclick = () => copyText(code, b);
    }, 0);
    return `<div class="codebox"><button class="copybtn" id="${id}">${label || 'copiar'}</button>${esc(code)}</div>`;
  }

  /* ── badges ────────────────────────────────────── */
  const badgeOrigin = (o) => `<span class="badge b-${o}">${esc(originInfo(o).label)}</span>`;
  const badgeLic = (l) => `<span class="badge b-lic">${esc(l)}</span>`;
  const badgeDom = (d) => `<span class="badge b-dom">${esc(domLabel(d))}</span>`;

  /* ── páginas ───────────────────────────────────── */
  function pageHome() {
    const nSkills = DATA.skills.length;
    const nSources = DATA.sources.length;
    const nDomains = Object.keys(DATA.domains).length;
    const nNative = DATA.skills.filter((s) => s.origin === 'nativa').length;
    return `
    <section class="hero">
      <div class="kicker">Códex · biblioteca & escola para agentes</div>
      <h1>A escola que o agente consulta <em>antes de agir</em> — e o lugar onde ele aprende a perguntar.</h1>
      <p class="lead">O Códex reúne skills verificadas com crédito, um método de <b>Intake</b> que transforma
      "fala alguma coisa" em tarefa séria com UMA mensagem de perguntas, e um <b>Mapa de Contexto</b> que faz o
      agente ler projetos em partes para economizar tokens. Sem backend, sem login: conhecimento estático,
      versionável e consultável por qualquer agente.</p>
      <div class="stats">
        <div class="stat"><b>${nSkills}</b><span>skills catalogadas</span></div>
        <div class="stat"><b>${nSources}</b><span>fontes com crédito</span></div>
        <div class="stat"><b>${nDomains}</b><span>domínios</span></div>
        <div class="stat"><b>${nNative}</b><span>skills nativas</span></div>
      </div>
    </section>

    <h2 class="sec"><span class="num">01</span>Como o agente usa o Códex</h2>
    <p class="secdesc">O fluxo que você descreveu, formalizado: consultar → perguntar → propor skills → executar com gates.</p>
    <div class="flowline">
      <div class="fstep"><div class="n">PASSO 1</div><h4>Mensagem chega</h4><p>Mesmo "fala alguma coisa" entra pelo Intake — nunca pelo chute.</p></div>
      <div class="fstep"><div class="n">PASSO 2</div><h4>Consulta a biblioteca</h4><p>Busca por domínio seleciona 2–4 skills candidatas. Sob demanda, não tudo.</p></div>
      <div class="fstep"><div class="n">PASSO 3</div><h4>UMA mensagem de perguntas</h4><p>Até 5 perguntas numeradas, cada uma com padrão proposto. Volta pro usuário.</p></div>
      <div class="fstep"><div class="n">PASSO 4</div><h4>Skills propostas</h4><p>Checklist numerado: usuário responde "1,3", "todas" ou "nenhuma".</p></div>
      <div class="fstep"><div class="n">PASSO 5</div><h4>Executa com contrato</h4><p>Objetivo, restrições, entrega e pronto-quando registrados. Skills ativadas.</p></div>
      <div class="fstep"><div class="n">PASSO 6</div><h4>Verifica e entrega</h4><p>Gates da skill + evidência real antes de dizer "pronto".</p></div>
    </div>

    <h2 class="sec"><span class="num">02</span>Comece por aqui</h2>
    <div class="grid">
      <button class="card" data-nav="#/intake">
        <div class="top">${badgeOrigin('nativa')}</div>
        <h3>Intake — a mensagem eficiente</h3>
        <p>O método + laboratório interativo: cole uma mensagem vaga e veja a pergunta estruturada que o agente deveria fazer, com skills sugeridas.</p>
        <div class="foot"><span class="consult">Abrir laboratório →</span></div>
      </button>
      <button class="card" data-nav="#/mapa">
        <div class="top">${badgeOrigin('nativa')}</div>
        <h3>Mapa de Contexto — a skill "tipo Obsidian"</h3>
        <p>Ler o projeto em partes: scan raso → MAPA.md → leitura sob demanda. Acha o arquivo certo rápido e corta o consumo de tokens.</p>
        <div class="foot"><span class="consult">Ver método →</span></div>
      </button>
      <button class="card" data-nav="#/biblioteca">
        <div class="top">${badgeOrigin('propria')} ${badgeOrigin('anthropic')} ${badgeOrigin('superpowers')} ${badgeOrigin('vercel')}</div>
        <h3>Biblioteca — ${nSkills} skills com crédito</h3>
        <p>Suas skills + Anthropic + Superpowers (obra) + Vercel + GitHub. Cada ficha diz quando usar, o fluxo, a licença e de onde veio.</p>
        <div class="foot"><span class="consult">Explorar catálogo →</span></div>
      </button>
      <button class="card" data-nav="#/agents">
        <div class="top"><span class="badge b-lic">AGENTS.md</span></div>
        <h3>AGENTS.md — a porta de entrada</h3>
        <p>Enxuto por decisão: regras de ouro + fluxo + template, apontando para os arquivos especializados em vez de conter tudo.</p>
        <div class="foot"><span class="consult">Ler arquivo →</span></div>
      </button>
    </div>

    <h2 class="sec"><span class="num">03</span>Por que isto reduz erro</h2>
    <div class="split">
      <div class="panel">
        <h3>Conhecimento ≠ volume</h3>
        <p>Juntar muitas skills não melhora agente nenhum por si só. O que melhora é: gatilho certo (<b>when</b>),
        instrução enxuta carregada sob demanda, gates de verificação e crédito rastreável para atualizar quando a fonte mudar.
        Cada ficha deste catálogo tem esses quatro campos — é esse o critério de qualidade da biblioteca.</p>
      </div>
      <div class="panel">
        <h3>Perguntar é método, não falta de capacidade</h3>
        <p>O agente que pergunta em UMA mensagem eficiente (Intake) e confere no fim (discernment-nudge,
        verification-before-completion) erra menos que o agente que corre. O Superpowers de Jesse Vincent prova o padrão:
        <b>brainstorming</b> é o portão antes de qualquer código — e é a skill mais instalada do ecossistema.</p>
      </div>
    </div>`;
  }

  function skillCard(s) {
    return `
    <button class="card" data-skill="${s.id}">
      <div class="top">${badgeOrigin(s.origin)} ${badgeLic(s.license)}</div>
      <h3>${esc(s.name)}</h3>
      <p>${esc(s.summary)}</p>
      <div class="foot">${s.domains.slice(0, 2).map(badgeDom).join('')}<span class="consult">Consultar →</span></div>
    </button>`;
  }

  function pageBiblioteca() {
    const doms = Object.keys(DATA.domains);
    const origins = Object.keys(DATA.origins);
    return `
    <div class="pagehead">
      <div class="kicker">Catálogo</div>
      <h1>Biblioteca de skills</h1>
      <p>Busque por texto, filtre por domínio e origem. Cada ficha traz: o que é, <b>quando usar</b>, o fluxo do agente,
      instalação, licença e crédito da fonte. Clique para consultar.</p>
    </div>
    <div class="toolbar">
      <div class="chipsrow"><span class="chipsrow-label">Domínio</span>
        <div class="chips" id="domChips">
          <button class="chip ${state.domain === 'todos' ? 'on' : ''}" data-dom="todos">Todos</button>
          ${doms.map((d) => `<button class="chip ${state.domain === d ? 'on' : ''}" data-dom="${d}">${esc(DATA.domains[d])}</button>`).join('')}
        </div>
      </div>
      <div class="chipsrow"><span class="chipsrow-label">Origem</span>
        <div class="chips" id="origChips">
          <button class="chip ${state.origin === 'todos' ? 'on' : ''}" data-orig="todos">Todas</button>
          ${origins.map((o) => `<button class="chip ${state.origin === o ? 'on' : ''}" data-orig="${o}">${esc(DATA.origins[o].short)}</button>`).join('')}
        </div>
      </div>
    </div>
    <div class="count" id="count"></div>
    <div class="grid" id="skillGrid"></div>`;
  }

  function renderGrid() {
    const grid = $('#skillGrid');
    if (!grid) return;
    const q = state.q.toLowerCase().trim();
    const list = DATA.skills.filter((s) => {
      if (state.domain !== 'todos' && !s.domains.includes(state.domain)) return false;
      if (state.origin !== 'todos' && s.origin !== state.origin) return false;
      if (!q) return true;
      const hay = [s.name, s.summary, s.when, s.author, (s.kw || []).join(' '), s.domains.map(domLabel).join(' ')].join(' ').toLowerCase();
      return hay.includes(q);
    });
    $('#count').textContent = `${list.length} de ${DATA.skills.length} skills` + (q ? ` para "${state.q}"` : '');
    grid.innerHTML = list.length ? list.map(skillCard).join('') : '<div class="empty">Nada encontrado. Tente outro termo — ou use a skill find-skills para buscar no ecossistema inteiro.</div>';
    grid.querySelectorAll('[data-skill]').forEach((b) => (b.onclick = () => openSkill(b.dataset.skill)));
  }

  function pageIntake() {
    return `
    <div class="pagehead">
      <div class="kicker">Skill nativa · biblioteca/intake.md</div>
      <h1>Intake — de "fala alguma coisa" a tarefa séria</h1>
      <p>O agente consulta a biblioteca, volta pro usuário com <b>UMA mensagem eficiente</b> de perguntas e skills
      propostas, e só então executa. Abaixo: o método, o template e um laboratório para testar com mensagens reais.</p>
    </div>
    <div class="split">
      <div class="panel">
        <h3>Anatomia da mensagem eficiente</h3>
        <ul class="rules-list">
          <li><b>UMA mensagem só</b> — nunca pingar perguntas uma a uma.</li>
          <li><b>Máximo 5 perguntas</b>, numeradas — as que mais reduzem risco.</li>
          <li><b>Toda pergunta tem um padrão</b> — responder pode ser só "1. sim".</li>
          <li><b>Skills como checklist numerado</b> — ativar é responder "1,3" ou "todas".</li>
          <li><b>Promessa de padrão no silêncio</b> — "sem resposta, sigo com os padrões".</li>
          <li><b>Até ~140 palavras</b>, sem preâmbulo e sem desculpa.</li>
        </ul>
        <h3 style="margin-top:22px">Template</h3>
        ${codebox(`Antes de começar, 4 perguntas rápidas — responda só o que importa:
1. Objetivo: minha leitura é "<leitura>". Confirma ou corrige?
2. Restrições: prazo, stack, orçamento, o que NÃO pode? (padrão: nenhuma)
3. Entrega: o que você recebe no fim? (padrão: <entrega provável>)
4. Pronto quando: como saberemos que ficou bom? (padrão: <critério objetivo>)

Skills sugeridas — responda com números, "todas" ou "nenhuma":
[1] <skill> — <porquê curto>
[2] <skill> — <porquê curto>

Sem resposta, sigo com os padrões acima.`, 'copiar template')}
      </div>
      <div class="panel">
        <h3>Laboratório de Intake</h3>
        <p>Cole a mensagem do usuário (até a mais vaga possível) e veja a resposta que um agente com o Códex deveria dar.</p>
        <textarea class="lab" id="labInput" placeholder='Ex.: "fala alguma coisa" ou "faz um site pra minha barbearia"'></textarea>
        <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">
          <button class="btn" id="labRun">Transformar →</button>
          <button class="btn ghost" id="labDemo">Exemplo: "fala alguma coisa"</button>
        </div>
        <div class="lab-out" id="labOut"></div>
      </div>
    </div>`;
  }

  function runLab(text) {
    const rules = DATA.intakeRules;
    const matched = rules.filter((r) => r.re.test(text));
    const base = matched.length ? matched[0] : DATA.intakeFallback;
    // reúne skills sem duplicar (máx 5)
    const ids = [];
    for (const m of [base, ...matched.slice(1)]) for (const sid of m.skills) if (!ids.includes(sid)) ids.push(sid);
    const skills = ids.slice(0, 5).map(byId).filter(Boolean);
    const guess = matched.length ? base.guess : 'ainda não está claro — pode ser um projeto, uma dúvida ou um teste';
    const msg =
`Antes de começar, 4 perguntas rápidas — responda só o que importa:
1. Objetivo: minha leitura é "${guess}". Confirma ou corrige?
2. Restrições: prazo, stack, orçamento, o que NÃO pode? (padrão: nenhuma)
3. Entrega: o que você recebe no fim? (padrão: ${base.defaultDeliver || 'o que você definir aqui'})
4. Pronto quando: como saberemos que ficou bom? (padrão: ${base.defaultDone || 'o que você definir aqui'})

Skills que sugiro ativar — responda com números, "todas" ou "nenhuma":
${skills.map((s, i) => `[${i + 1}] ${s.name} — ${shortWhy(s)}`).join('\n')}

Sem resposta, sigo com os padrões acima.`;
    const out = $('#labOut');
    out.className = 'lab-out show';
    out.innerHTML = `
      <h4>Domínios detectados</h4>
      <div class="chips">${(base.domains || []).map((d) => `<span class="badge b-dom">${esc(domLabel(d))}</span>`).join('') || '<span class="badge b-dom">geral</span>'}</div>
      <h4>Skills candidatas (clique para consultar)</h4>
      <div class="relchips">${skills.map((s) => `<button class="relchip" data-skill="${s.id}">${esc(s.name)}</button>`).join('')}</div>
      <h4>Mensagem que o agente envia</h4>
      <div class="msgbox">${esc(msg)}<button class="copybtn" id="labCopy">copiar</button></div>`;
    out.querySelectorAll('[data-skill]').forEach((b) => (b.onclick = () => openSkill(b.dataset.skill)));
    $('#labCopy').onclick = function () { copyText(msg, this); };
  }
  function shortWhy(s) {
    const w = s.summary.split(':')[0].split('—')[0].split('.')[0];
    return (w.length > 46 ? w.slice(0, 44) + '…' : w).toLowerCase();
  }

  function pageMapa() {
    return `
    <div class="pagehead">
      <div class="kicker">Skill nativa · biblioteca/mapa-de-contexto.md</div>
      <h1>Mapa de Contexto — ler o projeto em partes</h1>
      <p>A skill que você lembrava como "obsidian": em vez de ler o projeto inteiro (caro em tokens e lento),
      o agente faz um scan raso, escreve um <b>MAPA.md</b> e passa a carregar só a parte que a tarefa pede —
      o mesmo princípio de divulgação progressiva das Agent Skills, aplicado a código.</p>
    </div>
    <div class="split">
      <div class="panel">
        <h3>Procedimento</h3>
        <ol class="rules-list">
          <li><b>Scan raso</b>: estrutura até 2–3 níveis (ignora node_modules, build, .git).</li>
          <li><b>Âncoras primeiro</b>: package.json / pyproject, README, entry points, rotas.</li>
          <li><b>Escreve o MAPA.md</b>: módulos, responsabilidades, convenções, "mudança típica → arquivos", zonas de risco.</li>
          <li><b>Por tarefa</b>: lê SOMENTE o que o mapa apontar.</li>
          <li><b>Busca antes de leitura</b>: grep/glob; arquivo &gt;500 linhas por intervalo.</li>
          <li><b>Atualiza o mapa</b> quando a estrutura mudar, no mesmo commit.</li>
        </ol>
        <h3 style="margin-top:20px">Orçamento duro de tokens</h3>
        <p>No máximo ~8 arquivos lidos por inteiro antes de ter uma hipótese testável. Estourou? Volta ao mapa e refina a busca — nunca "ler mais um pouquinho de tudo".</p>
      </div>
      <div class="panel">
        <h3>Estrutura do MAPA.md</h3>
        ${codebox(`# MAPA.md — <projeto>
Visão: <o que é, em 2 linhas>

## Estrutura
- src/app/       → rotas (Next.js App Router)
- src/components/→ UI compartilhada
- src/lib/       → regras de negócio e clientes
- tests/         → Playwright + unit

## Entry points
- src/app/layout.tsx → raiz; src/app/page.tsx → home
- Fluxo de dados: página → lib/api.ts → fetch

## Mudança típica → arquivos
- nova rota        → src/app/<rota>/page.tsx + nav
- novo campo       → lib/types.ts + form + api
- mudar cor/tema   → app/globals.css (tokens)

## Zonas de risco
- lib/api.ts (14 importadores) — mudar com teste
- legacy/ — não tocar sem pedido explícito`, 'copiar modelo')}
        <h3 style="margin-top:20px">E a ideia do Obsidian?</h3>
        <p>Obsidian é um app de notas — não existe "skill obsidian" oficial. Mas a sua intuição estava certa:
        notas pequenas, ligadas, carregadas sob demanda. No ecossistema de agentes esse padrão se chama
        <b>context map</b> — ver as skills <a href="#/skill/context-map">context-map</a> (GitHub) e
        <a href="#/skill/mapa-de-contexto">mapa-de-contexto</a> (nativa).</p>
      </div>
    </div>`;
  }

  function pageAgents() {
    return `
    <div class="pagehead">
      <div class="kicker">Porta de entrada</div>
      <h1>AGENTS.md</h1>
      <p>Decisão de arquitetura: o AGENTS.md <b>não contém o conhecimento</b> — ele contém as regras de ouro,
      o fluxo e o template, e aponta para os arquivos especializados (skills, biblioteca/*.md, catálogo).
      Assim ele continua enxuto e sempre carregável, enquanto a biblioteca cresce sem inflar o contexto.</p>
      <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">
        <button class="btn ghost" id="copyAgents">Copiar AGENTS.md</button>
        <a class="btn" href="AGENTS.md" download>Baixar arquivo</a>
      </div>
    </div>
    <div class="panel md" id="mdAgents"></div>`;
  }

  function pageCreditos() {
    return `
    <div class="pagehead">
      <div class="kicker">Procedência</div>
      <h1>Créditos e fontes</h1>
      <p>Nada aqui é cópia oculta: cada skill do catálogo tem autor, repositório e licença na própria ficha.
      Verificado em <b>${esc(DATA.verifiedAt)}</b>. Os resumos em português são curadoria deste projeto e não substituem os originais.</p>
    </div>
    <div class="srcgrid">
      ${DATA.sources.map((s) => `
      <div class="srccard">
        <h3><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)} ↗</a></h3>
        <span class="lic">Licença: ${esc(s.license)}</span>
        <p>${esc(s.used)}</p>
        <p class="note">${esc(s.note)}</p>
      </div>`).join('')}
    </div>
    <div class="panel" style="margin-top:22px">
      <h3>Política de uso</h3>
      <ul class="rules-list">
        <li>Skills <b>MIT / Apache-2.0</b>: use, adapte e redistribua mantendo autoria e licença.</li>
        <li>Skills <b>source-available</b> (docx, pdf, pptx, xlsx da Anthropic): estude; leia o LICENSE.txt antes de redistribuir.</li>
        <li>Skills <b>sem licença declarada</b>: use como referência de método; não redistribua os arquivos.</li>
        <li>Skills <b>com scripts</b>: revise o script antes de executar — o agente roda o que a skill mandar.</li>
        <li>Ao incorporar skill nova via <b>find-skills</b>: registre no catálogo com origem, licença e data.</li>
      </ul>
    </div>`;
  }

  /* ── drawer de skill ───────────────────────────── */
  function openSkill(id) {
    const s = byId(id);
    if (!s) return;
    location.hash = '#/skill/' + id;
  }
  function renderSkillDrawer(id) {
    const s = byId(id);
    if (!s) { closeDrawer(); return; }
    drawer.innerHTML = `
      <button class="close" aria-label="Fechar">✕</button>
      <div class="badges">${badgeOrigin(s.origin)} ${badgeLic(s.license)} ${s.domains.map(badgeDom).join('')}</div>
      <h2>${esc(s.name)}</h2>
      <p>${esc(s.summary)}</p>
      <h4>Quando usar</h4><p>${esc(s.when)}</p>
      <h4>Fluxo do agente</h4>
      <ol class="flowlist">${s.flow.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>
      ${s.notes ? `<h4>Observações</h4><div class="notebox"><b>!</b> ${esc(s.notes)}</div>` : ''}
      <h4>Instalação / acesso</h4>
      ${codebox(s.install, 'copiar')}
      ${s.file ? `<p class="srclink" style="margin-top:8px">Arquivo local: <a href="${esc(s.file)}" target="_blank">${esc(s.file)}</a></p>` : ''}
      <h4>Fonte e crédito</h4>
      <p class="srclink">${esc(s.author)}${s.url ? ` — <a href="${esc(s.url)}" target="_blank" rel="noopener">repositório ↗</a>` : ''} · licença ${esc(s.license)}</p>
      ${s.related && s.related.length ? `<h4>Relacionadas</h4><div class="relchips">${s.related.map((r) => {
        const rs = byId(r); return rs ? `<button class="relchip" data-skill="${r}">${esc(rs.name)}</button>` : '';
      }).join('')}</div>` : ''}`;
    drawer.querySelector('.close').onclick = closeDrawer;
    drawer.querySelectorAll('[data-skill]').forEach((b) => (b.onclick = () => openSkill(b.dataset.skill)));
    drawer.scrollTop = 0;
    drawer.classList.add('show');
    overlay.classList.add('show');
    drawer.setAttribute('aria-hidden', 'false');
  }
  function closeDrawer() {
    drawer.classList.remove('show');
    overlay.classList.remove('show');
    drawer.setAttribute('aria-hidden', 'true');
    if (location.hash.startsWith('#/skill/')) history.back();
  }
  overlay.onclick = closeDrawer;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
      e.preventDefault(); $('#globalSearch').focus();
    }
  });

  /* ── router ────────────────────────────────────── */
  const routes = {
    '/inicio': pageHome, '/': pageHome,
    '/biblioteca': pageBiblioteca,
    '/intake': pageIntake,
    '/mapa': pageMapa,
    '/agents': pageAgents,
    '/creditos': pageCreditos
  };
  function currentPath() {
    const h = location.hash.replace(/^#/, '') || '/inicio';
    return h;
  }
  function render() {
    const path = currentPath();
    // rota de skill → abre drawer sobre a página atual (ou home)
    const skillMatch = path.match(/^\/skill\/(.+)$/);
    if (skillMatch) {
      if (!drawer.classList.contains('show')) {
        const base = document.body.dataset.lastPage || '/inicio';
        view.innerHTML = (routes[base] || pageHome)();
        afterRender(base);
      }
      renderSkillDrawer(decodeURIComponent(skillMatch[1]));
      return;
    }
    closeDrawerSilent();
    const fn = routes[path] || pageHome;
    view.innerHTML = fn();
    document.body.dataset.lastPage = routes[path] ? path : '/inicio';
    afterRender(path);
    window.scrollTo({ top: 0 });
  }
  function closeDrawerSilent() {
    drawer.classList.remove('show');
    overlay.classList.remove('show');
    drawer.setAttribute('aria-hidden', 'true');
  }
  function afterRender(path) {
    // nav ativo
    document.querySelectorAll('.mainnav a').forEach((a) => {
      const href = a.getAttribute('href').replace('#', '');
      a.classList.toggle('active', href === path || (path.startsWith('/skill') && href === '/biblioteca'));
    });
    // cards de navegação da home
    view.querySelectorAll('[data-nav]').forEach((b) => (b.onclick = () => (location.hash = b.dataset.nav)));
    if (path === '/biblioteca') {
      $('#domChips').querySelectorAll('[data-dom]').forEach((c) => (c.onclick = () => { state.domain = c.dataset.dom; renderGrid(); syncChips('#domChips', 'data-dom', state.domain); }));
      $('#origChips').querySelectorAll('[data-orig]').forEach((c) => (c.onclick = () => { state.origin = c.dataset.orig; renderGrid(); syncChips('#origChips', 'data-orig', state.origin); }));
      renderGrid();
    }
    if (path === '/intake') {
      $('#labRun').onclick = () => {
        const t = $('#labInput').value.trim();
        if (!t) { $('#labInput').focus(); return; }
        runLab(t);
      };
      $('#labDemo').onclick = () => { $('#labInput').value = 'fala alguma coisa'; runLab('fala alguma coisa'); };
      $('#labInput').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('#labRun').click(); });
    }
    if (path === '/agents') {
      $('#mdAgents').innerHTML = mdToHtml(DATA.agentsMd);
      $('#copyAgents').onclick = function () { copyText(DATA.agentsMd, this); };
    }
  }
  function syncChips(sel, attr, val) {
    document.querySelectorAll(sel + ' .chip').forEach((c) => c.classList.toggle('on', c.getAttribute(attr) === val));
  }

  // busca global
  const gs = $('#globalSearch');
  gs.addEventListener('input', () => {
    state.q = gs.value;
    if (currentPath() !== '/biblioteca' && state.q) location.hash = '#/biblioteca';
    else renderGrid();
  });
  gs.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && currentPath() !== '/biblioteca') location.hash = '#/biblioteca';
    if (e.key === 'Escape') { gs.value = ''; state.q = ''; gs.blur(); renderGrid(); }
  });

  window.addEventListener('hashchange', render);
  render();
})();
