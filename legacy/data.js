// Códex — catálogo de conhecimento para agentes
// Curadoria em PT-BR verificada em 2026-11-28. Resumos não substituem os originais.
const DATA = {
  verifiedAt: '2026-11-28',

  origins: {
    nativa:      { label: 'Nativa Códex',        short: 'Códex' },
    propria:     { label: 'lucasgabrieldevgg',   short: 'Suas skills' },
    anthropic:   { label: 'Anthropic',           short: 'Anthropic' },
    superpowers: { label: 'obra / superpowers',  short: 'Superpowers' },
    vercel:      { label: 'Vercel Labs',         short: 'Vercel' },
    github:      { label: 'GitHub',              short: 'GitHub' }
  },

  domains: {
    intake: 'Intake & Planejamento',
    eng:    'Engenharia de Software',
    qa:     'Qualidade & Testes',
    sec:    'Segurança',
    pesq:   'Pesquisa',
    des:    'Design',
    mid:    'Movimento & Mídia',
    esc:    'Escrita & Comunicação',
    doc:    'Documentos',
    infra:  'Plataforma & Infra',
    meta:   'Meta-skills'
  },

  sources: [
    {
      name: 'Lucas Gabriel — lucasgabrieldevgg',
      url: 'https://github.com/lucasgabrieldevgg',
      license: 'MIT (na maioria dos repositórios)',
      used: 'Skills autorais que são a base do catálogo: projects, research, security, design, motion, theskill, video, reversing e threed.',
      note: 'Autor deste projeto. Repositórios conferidos diretamente no perfil em 2026-11-28.'
    },
    {
      name: 'Anthropic — anthropics/skills',
      url: 'https://github.com/anthropics/skills',
      license: 'Apache-2.0 na maioria; docx/pdf/pptx/xlsx são source-available (não open source)',
      used: '21 skills oficiais: skill-creator, frontend-design, webapp-testing, mcp-builder, discernment-nudge, doc-coauthoring, internal-comms, documentos, canvas-design, algorithmic-art, web-artifacts-builder, theme-factory e brand-guidelines.',
      note: 'Leia o LICENSE.txt de cada pasta antes de redistribuir. Algumas skills incluem scripts que o agente executa.'
    },
    {
      name: 'Jesse Vincent (obra) — superpowers',
      url: 'https://github.com/obra/superpowers',
      license: 'MIT',
      used: 'Metodologia completa de desenvolvimento: brainstorming, writing-plans, executing-plans, test-driven-development, systematic-debugging, verification-before-completion, code review, subagent-driven-development e git workflow.',
      note: 'Skills ativam por contexto. brainstorming (~435 mil installs) é a referência do fluxo "perguntar antes de executar".'
    },
    {
      name: 'Vercel Labs — skills e agent-skills',
      url: 'https://github.com/vercel-labs/agent-skills',
      license: 'MIT quando declarado; várias skills sem licença no frontmatter',
      used: 'find-skills (descoberta via skills.sh), vercel-react-best-practices (70 regras), web-design-guidelines, composition-patterns, deploy-to-vercel, react-view-transitions, vercel-optimize, writing-guidelines, react-native-skills e agent-browser.',
      note: 'find-skills fica em vercel-labs/skills. A pasta react-best-practices contém a skill vercel-react-best-practices (nome de pasta ≠ nome no frontmatter).'
    },
    {
      name: 'GitHub — awesome-copilot',
      url: 'https://github.com/github/awesome-copilot',
      license: 'Ver repositório',
      used: 'Skill context-map: mapa dos arquivos relevantes a uma tarefa antes de implementar mudanças.',
      note: 'Referência principal do padrão "context map" usado na skill nativa Mapa de Contexto.'
    },
    {
      name: 'Ecossistema — skills.sh e agentskills.io',
      url: 'https://agentskills.io/specification',
      license: 'Especificação aberta',
      used: 'Formato Agent Skills (SKILL.md com frontmatter YAML, divulgação progressiva, referências sob demanda) e o CLI npx skills (find / add) do diretório skills.sh.',
      note: 'A especificação recomenda instruções enxutas no SKILL.md e detalhes em arquivos de referência separados.'
    }
  ],

  skills: [
    // ── NATIVAS (criadas neste projeto) ─────────────────────────────
    {
      id: 'intake-codex', name: 'Intake Códex', origin: 'nativa',
      author: 'Códex (este projeto)', license: 'MIT (proposta)',
      file: 'biblioteca/intake.md', url: null, install: 'Copie biblioteca/intake.md para o seu agente (formato SKILL.md).',
      domains: ['intake', 'meta'],
      summary: 'Transforma mensagens vagas ("fala alguma coisa", "faz um site") em tarefa séria: UMA mensagem com no máximo 5 perguntas, padrões propostos e skills numeradas para o usuário ativar.',
      when: 'Sempre que o pedido for ambíguo, curto demais ou sem critério de pronto.',
      flow: [
        'Classifique a mensagem: dá para executar sem chutar?',
        'Consulte o catálogo e selecione 2–4 skills candidatas pelo domínio',
        'Envie UMA mensagem: 3–5 perguntas numeradas, cada uma com padrão proposto',
        'Liste as skills sugeridas numeradas; o usuário responde com números, "todas" ou "nenhuma"',
        'Registre as respostas como contrato: objetivo, restrições, entrega, pronto-quando',
        'Execute com as skills ativadas e rode os gates antes de entregar'
      ],
      notes: 'Inspirada em projects (intent-first intake), brainstorming (obra) e discernment-nudge (Anthropic).',
      related: ['mapa-de-contexto', 'projects', 'brainstorming', 'discernment-nudge']
    },
    {
      id: 'mapa-de-contexto', name: 'Mapa de Contexto', origin: 'nativa',
      author: 'Códex (este projeto)', license: 'MIT (proposta)',
      file: 'biblioteca/mapa-de-contexto.md', url: null, install: 'Copie biblioteca/mapa-de-contexto.md para o seu agente (formato SKILL.md).',
      domains: ['eng', 'meta'],
      summary: 'A skill "tipo Obsidian": lê o projeto em partes (scan raso → MAPA.md → leitura sob demanda) para achar o arquivo certo rápido e economizar tokens, em vez de ler tudo.',
      when: 'Ao começar trabalho em um projeto existente, grande ou desconhecido.',
      flow: [
        'Scan: liste a estrutura até 2–3 níveis (ignore node_modules, build, .git)',
        'Leia as âncoras: manifestos, README, entry points, rotas',
        'Escreva/atualize o MAPA.md: módulos, responsabilidades, convenções, "mudança típica → arquivos"',
        'Por tarefa: leia SOMENTE o que o mapa apontar',
        'Prefira busca (grep/glob) a leitura integral; arquivos longos por intervalo',
        'Atualize o mapa quando a estrutura mudar'
      ],
      notes: 'Orçamento duro: ~8 arquivos por inteiro no máximo antes de ter hipótese testável. Baseada no padrão context map (github/awesome-copilot, agent-ops-context-map).',
      related: ['context-map', 'intake-codex', 'systematic-debugging']
    },

    // ── SUAS SKILLS (lucasgabrieldevgg) ──────────────────────────────
    {
      id: 'projects', name: 'projects', origin: 'propria',
      author: 'Lucas Gabriel', license: 'MIT',
      url: 'https://github.com/lucasgabrieldevgg/projects',
      install: 'npx skills add lucasgabrieldevgg/projects',
      domains: ['intake', 'eng', 'infra'],
      summary: 'Criação de projetos como disciplina: intake orientado a intenção, decisões "boring by default", scaffolds provados com smoke test e memória que sobrevive à sessão.',
      when: 'Ao iniciar um projeto novo do zero, com usuário pedindo "cria um app/site/sistema".',
      flow: [
        'Intake pela intenção real, não pelo pedido literal',
        'Decisões padrão entediantes e justificadas (stack, estrutura, deploy)',
        'Scaffold mínimo provado com smoke test antes de crescer',
        'Memória de decisões persistida para sobreviver à sessão'
      ],
      related: ['intake-codex', 'brainstorming', 'writing-plans']
    },
    {
      id: 'research', name: 'research', origin: 'propria',
      author: 'Lucas Gabriel', license: 'MIT',
      url: 'https://github.com/lucasgabrieldevgg/research',
      install: 'npx skills add lucasgabrieldevgg/research',
      domains: ['pesq'],
      summary: 'Método de pesquisa em 6 etapas (Frame → Plan → Gather → Verify → Synthesize → Deliver) + toolbox verificada de 50+ APIs gratuitas de pesquisa, MCP servers e datasets.',
      when: 'Quando a tarefa exige fontes confiáveis, dados verificados e síntese citada.',
      flow: [
        'Frame: defina a pergunta e o que contaria como resposta',
        'Plan: escolha fontes e orçamento de coleta',
        'Gather: colete com procedência registrada',
        'Verify: cruze fontes e descarte o fraco',
        'Synthesize: resumo com citações',
        'Deliver: entregue no formato pedido'
      ],
      related: ['discernment-nudge', 'doc-coauthoring']
    },
    {
      id: 'security', name: 'security', origin: 'propria',
      author: 'Lucas Gabriel', license: 'MIT',
      url: 'https://github.com/lucasgabrieldevgg/security',
      install: 'npx skills add lucasgabrieldevgg/security',
      domains: ['sec', 'qa'],
      summary: 'Segurança defensiva para apps web feitos por IA: escrever seguro por padrão, auditar com precisão e provar com requisições reais. Mesclada das melhores skills de segurança do GitHub.',
      when: 'Sempre que houver autenticação, dados de usuário, uploads, pagamentos ou deploy público.',
      flow: [
        'Escreva seguro por padrão (validação, mínimos privilégios, segredos fora do código)',
        'Audite com precisão: ameaças concretas, não checklist genérico',
        'Prove com requisições reais contra o app',
        'Corrija e re-teste antes de entregar'
      ],
      related: ['webapp-testing', 'verification-before-completion']
    },
    {
      id: 'design', name: 'design', origin: 'propria',
      author: 'Lucas Gabriel', license: 'MIT',
      url: 'https://github.com/lucasgabrieldevgg/design',
      install: 'npx skills add lucasgabrieldevgg/design',
      domains: ['des'],
      summary: 'Visual craft para agentes: interfaces que parecem desenhadas, não geradas. Quatro modos (DE-SLOP / CREATE / RESTYLE / STUDY) com referências especializadas e gates de qualidade.',
      when: 'Ao criar ou reformular qualquer interface visual.',
      flow: [
        'Escolha o modo: DE-SLOP (limpar IA-genérico), CREATE (novo), RESTYLE (existente), STUDY (analisar referência)',
        'Carregue só a referência do modo escolhido',
        'Aplique as decisões de craft (hierarquia, tipografia, cor, espaçamento)',
        'Passe pelos gates de qualidade antes de entregar'
      ],
      related: ['frontend-design', 'web-design-guidelines', 'theme-factory']
    },
    {
      id: 'motion', name: 'motion', origin: 'propria',
      author: 'Lucas Gabriel', license: 'MIT',
      url: 'https://github.com/lucasgabrieldevgg/motion',
      install: 'npx skills add lucasgabrieldevgg/motion',
      domains: ['des', 'mid'],
      summary: 'Animação por código com método craft-first: durações, biblioteca de easings, springs e coreografia + 8 stacks (CSS, WAAPI/FLIP, GSAP, Motion, SVG, Canvas…) e gates de acessibilidade e performance.',
      when: 'Quando a interface precisa de movimento com intenção — e não de animação decorativa.',
      flow: [
        'Defina a intenção do movimento (feedback, transição, atenção)',
        'Escolha a stack mínima que resolve (CSS antes de JS)',
        'Aplique durações/easings da biblioteca de craft',
        'Rode os gates: prefers-reduced-motion, 60fps, sem layout thrash'
      ],
      related: ['react-view-transitions', 'design']
    },
    {
      id: 'theskill', name: 'theskill', origin: 'propria',
      author: 'Lucas Gabriel', license: 'MIT',
      url: 'https://github.com/lucasgabrieldevgg/theskill',
      install: 'npx skills add lucasgabrieldevgg/theskill',
      domains: ['eng', 'qa', 'meta'],
      summary: 'Roteador de 7 subskills de polimento: craftsmanship, impeccable, stop-slop, code-impeccable, code-review, test-craft e commit-craft. Carrega cada referência só quando necessário.',
      when: 'Ao finalizar código, revisar, escrever testes ou commitar — o roteador escolhe a subskill certa.',
      flow: [
        'Identifique a fase do trabalho (escrever, revisar, testar, commitar)',
        'Carregue apenas a subskill daquela fase',
        'Aplique os critérios de polimento da subskill',
        'Confira o resultado contra a lista "stop-slop"'
      ],
      related: ['requesting-code-review', 'test-driven-development']
    },
    {
      id: 'video', name: 'video', origin: 'propria',
      author: 'Lucas Gabriel', license: 'MIT',
      url: 'https://github.com/lucasgabrieldevgg/video',
      install: 'npx skills add lucasgabrieldevgg/video',
      domains: ['mid'],
      summary: 'Edição de vídeo profissional por IA: gramática do corte, pipeline transcript→EDL, domínio de ffmpeg, áudio/cor/legendas, 32 receitas dual-stack e gates de verificação.',
      when: 'Tarefas de edição ou produção de vídeo com resultado verificável.',
      flow: [
        'Transcreva e trabalhe o corte a partir do transcript (EDL)',
        'Aplique a gramática do corte antes dos efeitos',
        'Use as receitas ffmpeg prontas para áudio, cor e legendas',
        'Verifique o arquivo final (ffprobe, reprodução, sync)'
      ],
      related: ['motion', 'threed']
    },
    {
      id: 'reversing', name: 'reversing', origin: 'propria',
      author: 'Lucas Gabriel', license: 'MIT',
      url: 'https://github.com/lucasgabrieldevgg/reversing',
      install: 'npx skills add lucasgabrieldevgg/reversing',
      domains: ['sec', 'eng'],
      summary: 'Engenharia reversa (REA) para agentes: triagem, deep-dive e resolução com loop estático + dinâmico + emulação, contra-medidas de anti-analysis e reversing de protocolos.',
      when: 'Análise de binários, malware ou protocolos — somente em alvos próprios ou autorizados.',
      flow: [
        'Triage: identificar o alvo e as proteções',
        'Deep-dive: estático → dinâmico → emulação',
        'Contrapor anti-analysis quando aparecer',
        'Documentar achados com evidência reproduzível'
      ],
      notes: 'Uso ético obrigatório: apenas com propriedade ou autorização explícita do alvo.',
      related: ['security', 'systematic-debugging']
    },
    {
      id: 'threed', name: 'threed', origin: 'propria',
      author: 'Lucas Gabriel', license: 'MIT',
      url: 'https://github.com/lucasgabrieldevgg/threed',
      install: 'npx skills add lucasgabrieldevgg/threed',
      domains: ['mid'],
      summary: 'Criação de modelos 3D verificados, não "arquivos esperançosos": gates de malha/unidades/orçamento, Blender headless, CAD paramétrico, pipeline de geração IA, reparo e otimização.',
      when: 'Tarefas 3D que exigem geometria válida e dentro de orçamento de polígonos.',
      flow: [
        'Defina unidades, escala e orçamento de polys',
        'Gere (Blender headless, CAD paramétrico ou IA)',
        'Valide a malha pelos gates (manifold, normais, tamanho)',
        'Repare/otimize e re-valide antes de entregar'
      ],
      related: ['video', 'canvas-design']
    },

    // ── ANTHROPIC (anthropics/skills) ────────────────────────────────
    {
      id: 'skill-creator', name: 'skill-creator', origin: 'anthropic',
      author: 'Anthropic', license: 'Apache-2.0',
      url: 'https://github.com/anthropics/skills/tree/main/skills/skill-creator',
      install: 'npx skills add anthropics/skills --skill skill-creator',
      domains: ['meta'],
      summary: 'A skill que cria skills: estrutura, testes de trigger, evals com análise de variância e otimização da description para ativar no momento certo.',
      when: 'Ao criar, melhorar ou avaliar qualquer skill nova — inclusive as desta biblioteca.',
      flow: [
        'Defina o trigger (quando a skill deve ativar)',
        'Escreva o SKILL.md enxuto + referências separadas',
        'Rode evals e ajuste a description até ativar certo',
        'Meça variância entre execuções'
      ],
      notes: 'Inclui scripts que o agente executa. ~445 mil installs.',
      related: ['writing-skills', 'find-skills', 'intake-codex']
    },
    {
      id: 'frontend-design', name: 'frontend-design', origin: 'anthropic',
      author: 'Anthropic', license: 'Apache-2.0',
      url: 'https://github.com/anthropics/skills/tree/main/skills/frontend-design',
      install: 'npx skills add anthropics/skills --skill frontend-design',
      domains: ['des', 'eng'],
      summary: 'Direção visual distinta e intencional ao construir ou reformular UI: estética, tipografia e layout com personalidade — o antídoto oficial contra "cara de template".',
      when: 'Ao construir UI nova ou reformular uma existente com direção estética.',
      flow: [
        'Defina a direção estética antes de codar',
        'Escolha tipografia e paleta com intenção',
        'Construa com hierarquia clara',
        'Revise contra o padrão "genérico de IA"'
      ],
      related: ['design', 'web-design-guidelines', 'canvas-design']
    },
    {
      id: 'webapp-testing', name: 'webapp-testing', origin: 'anthropic',
      author: 'Anthropic', license: 'Apache-2.0',
      url: 'https://github.com/anthropics/skills/tree/main/skills/webapp-testing',
      install: 'npx skills add anthropics/skills --skill webapp-testing',
      domains: ['qa'],
      summary: 'Testa apps web de verdade com Playwright: navegar fluxos, preencher formulários, capturar screenshots e achar regressões antes do usuário.',
      when: 'Para verificar que uma mudança web funciona — prova real, não "deve funcionar".',
      flow: [
        'Suba o app localmente',
        'Escreva/rode scripts Playwright dos fluxos críticos',
        'Capture evidência (screenshots, console, rede)',
        'Reporte falhas com passos para reproduzir'
      ],
      notes: 'Inclui scripts que o agente executa. ~217 mil installs.',
      related: ['agent-browser', 'verification-before-completion', 'security']
    },
    {
      id: 'mcp-builder', name: 'mcp-builder', origin: 'anthropic',
      author: 'Anthropic', license: 'Apache-2.0',
      url: 'https://github.com/anthropics/skills/tree/main/skills/mcp-builder',
      install: 'npx skills add anthropics/skills --skill mcp-builder',
      domains: ['infra', 'meta'],
      summary: 'Constrói servidores MCP que ligam agentes a serviços externos — em Python (FastMCP) ou TypeScript (MCP SDK), com recursos, prompts e ferramentas.',
      when: 'Quando a biblioteca precisar de consulta integrada via MCP, em vez de arquivos estáticos.',
      flow: [
        'Defina as ferramentas/recursos que o servidor expõe',
        'Escolha FastMCP (Python) ou MCP SDK (TS)',
        'Implemente com validação de entrada',
        'Teste com um cliente MCP real'
      ],
      notes: 'Inclui scripts. Caminho natural de evolução do Códex para consulta ao vivo.',
      related: ['skill-creator', 'claude-api']
    },
    {
      id: 'discernment-nudge', name: 'discernment-nudge', origin: 'anthropic',
      author: 'Anthropic', license: 'Apache-2.0',
      url: 'https://github.com/anthropics/skills/tree/main/skills/discernment-nudge',
      install: 'npx skills add anthropics/skills --skill discernment-nudge',
      domains: ['meta', 'intake'],
      summary: 'Anexa 2–3 perguntas curtas de follow-up após respostas substanciais: ajuda o usuário a conferir fatos, sondar raciocínio e perceber contexto que faltou.',
      when: 'Como hábito permanente após qualquer resposta importante — a versão "pós-entrega" da cultura de perguntar.',
      flow: [
        'Responda normalmente a pergunta',
        'Anexe 2–3 perguntas curtas de conferência',
        'Mire em: fatos-chave, suposições, contexto ausente'
      ],
      related: ['intake-codex', 'brainstorming', 'research']
    },
    {
      id: 'doc-coauthoring', name: 'doc-coauthoring', origin: 'anthropic',
      author: 'Anthropic', license: 'Ver LICENSE.txt',
      url: 'https://github.com/anthropics/skills/tree/main/skills/doc-coauthoring',
      install: 'npx skills add anthropics/skills --skill doc-coauthoring',
      domains: ['esc', 'doc'],
      summary: 'Coautoria de documentos estruturados (specs, propostas, RFCs) em etapas com revisão — o agente escreve junto, não de uma vez.',
      when: 'Para escrever documentos longos que precisam de estrutura e revisão por seção.',
      flow: [
        'Combine a estrutura do documento',
        'Escreva seção por seção',
        'Revise cada seção com o usuário',
        'Consolide e formate'
      ],
      related: ['internal-comms', 'writing-guidelines']
    },
    {
      id: 'internal-comms', name: 'internal-comms', origin: 'anthropic',
      author: 'Anthropic', license: 'Ver LICENSE.txt',
      url: 'https://github.com/anthropics/skills/tree/main/skills/internal-comms',
      install: 'npx skills add anthropics/skills --skill internal-comms',
      domains: ['esc'],
      summary: 'Comunicação interna: status reports, newsletters, updates e propostas nos formatos que a equipe realmente usa.',
      when: 'Ao escrever comunicação para equipe/empresa com formato consistente.',
      flow: ['Identifique o tipo de comunicado', 'Use o formato da casa', 'Corte jargão e enchimento', 'Revise o tom'],
      related: ['doc-coauthoring', 'writing-guidelines']
    },
    {
      id: 'documentos-office', name: 'docx · pdf · pptx · xlsx', origin: 'anthropic',
      author: 'Anthropic', license: 'Source-available (não open source)',
      url: 'https://github.com/anthropics/skills/tree/main/skills',
      install: 'npx skills add anthropics/skills --skill docx   (idem: pdf, pptx, xlsx)',
      domains: ['doc'],
      kw: ['word', 'powerpoint', 'planilha', 'excel', 'ocr', 'formulario'],
      summary: 'As 4 skills de documentos que movem os recursos do Claude: criar/ler/editar Word, PDF (extração, merge, forms, OCR), PowerPoint e Excel (fórmulas, gráficos, limpeza).',
      when: 'Qualquer tarefa que produz ou consome arquivos Office/PDF.',
      flow: [
        'Identifique o formato de saída pedido',
        'Carregue só a skill daquele formato',
        'Gere o arquivo com a biblioteca indicada pela skill',
        'Valide abrindo/lendo o arquivo gerado'
      ],
      notes: 'Licença proprietária/source-available: estude à vontade, mas leia o LICENSE.txt de cada pasta antes de redistribuir. Incluem scripts.',
      related: ['doc-coauthoring', 'theme-factory']
    },
    {
      id: 'canvas-design', name: 'canvas-design', origin: 'anthropic',
      author: 'Anthropic', license: 'Apache-2.0',
      url: 'https://github.com/anthropics/skills/tree/main/skills/canvas-design',
      install: 'npx skills add anthropics/skills --skill canvas-design',
      domains: ['mid', 'des'],
      summary: 'Arte visual estática (pôsteres, capas, cartazes) em PNG/PDF guiada por uma filosofia de design — não templates prontos.',
      when: 'Para peças gráficas estáticas com qualidade de estúdio.',
      flow: ['Defina a filosofia visual da peça', 'Compose no canvas', 'Revise contraste e hierarquia', 'Exporte PNG/PDF'],
      related: ['algorithmic-art', 'design', 'threed']
    },
    {
      id: 'algorithmic-art', name: 'algorithmic-art', origin: 'anthropic',
      author: 'Anthropic', license: 'Apache-2.0',
      url: 'https://github.com/anthropics/skills/tree/main/skills/algorithmic-art',
      install: 'npx skills add anthropics/skills --skill algorithmic-art',
      domains: ['mid'],
      summary: 'Arte generativa original com p5.js: flow fields, sistemas de partículas e exploração paramétrica interativa com seeded randomness.',
      when: 'Para arte gerada por código, reproduzível por seed.',
      flow: ['Escolha o sistema (partículas, campos, grid)', 'Fixe a seed', 'Explore parâmetros', 'Exporte o resultado'],
      notes: 'Inclui scripts que o agente executa.',
      related: ['canvas-design', 'motion']
    },
    {
      id: 'web-artifacts-builder', name: 'web-artifacts-builder', origin: 'anthropic',
      author: 'Anthropic', license: 'Apache-2.0',
      url: 'https://github.com/anthropics/skills/tree/main/skills/web-artifacts-builder',
      install: 'npx skills add anthropics/skills --skill web-artifacts-builder',
      domains: ['eng'],
      summary: 'Artefatos HTML multi-componente com React, Tailwind e shadcn/ui — para quando um artifact simples não basta (estado, rotas, componentes).',
      when: 'Ao construir protótipos web complexos de arquivo único/entrega rápida.',
      flow: ['Estruture componentes', 'Use shadcn/ui como base', 'Gerencie estado com clareza', 'Teste no navegador'],
      notes: 'Inclui scripts; um scanner externo apontou padrões perigosos (rm -rf/sudo) nos scripts — revise antes de executar.',
      related: ['frontend-design', 'webapp-testing']
    },
    {
      id: 'theme-factory', name: 'theme-factory', origin: 'anthropic',
      author: 'Anthropic', license: 'Apache-2.0',
      url: 'https://github.com/anthropics/skills/tree/main/skills/theme-factory',
      install: 'npx skills add anthropics/skills --skill theme-factory',
      domains: ['des'],
      summary: 'Toolkit de temas para artefatos: slides, docs, relatórios e landing pages, com 10 presets e geração de temas novos.',
      when: 'Para dar identidade visual consistente a um conjunto de entregas.',
      flow: ['Escolha ou gere o tema', 'Aplique tokens (cor, tipo, espaço)', 'Verifique contraste', 'Mantenha consistência entre peças'],
      related: ['brand-guidelines', 'design']
    },
    {
      id: 'brand-guidelines', name: 'brand-guidelines', origin: 'anthropic',
      author: 'Anthropic', license: 'Ver LICENSE.txt',
      url: 'https://github.com/anthropics/skills/tree/main/skills/brand-guidelines',
      install: 'npx skills add anthropics/skills --skill brand-guidelines',
      domains: ['des'],
      summary: 'Aplica o sistema de marca da Anthropic (cores e tipografia oficiais) a artefatos — o melhor exemplo público de como codificar uma marca inteira em skill.',
      when: 'Como modelo para criar a skill de marca do seu próprio produto.',
      flow: ['Carregue os tokens da marca', 'Aplique a qualquer artefato', 'Confira fidelidade'],
      related: ['theme-factory', 'design']
    },
    {
      id: 'claude-api', name: 'claude-api', origin: 'anthropic',
      author: 'Anthropic', license: 'Apache-2.0',
      url: 'https://github.com/anthropics/skills/tree/main/skills/claude-api',
      install: 'npx skills add anthropics/skills --skill claude-api',
      domains: ['pesq', 'infra'],
      summary: 'Referência da Claude API para agentes: modelos, parâmetros, ferramentas e padrões de uso corretos.',
      when: 'Ao escrever código que chama a Claude API.',
      flow: ['Consulte o modelo/parâmetro certo', 'Use os padrões da referência', 'Valide a resposta'],
      notes: 'Inclui scripts que chamam rede.',
      related: ['mcp-builder']
    },

    // ── SUPERPOWERS (obra) ───────────────────────────────────────────
    {
      id: 'brainstorming', name: 'brainstorming', origin: 'superpowers',
      author: 'Jesse Vincent (obra)', license: 'MIT',
      url: 'https://github.com/obra/superpowers',
      install: 'npx skills add obra/superpowers --skill brainstorming',
      domains: ['intake'],
      summary: 'O portão de entrada do Superpowers: antes de qualquer código, pergunta uma coisa por vez, propõe 2–3 abordagens com trade-offs e apresenta o design em seções aprováveis.',
      when: 'Quando os requisitos estão vagos — a referência clássica de "perguntar antes de executar".',
      flow: [
        'Pergunte uma coisa por vez (estilo socrático)',
        'Proponha 2–3 abordagens com trade-offs',
        'Apresente o design em seções digeríveis',
        'Só avance com aprovação explícita'
      ],
      notes: 'Skill mais instalada do pacote (~435 mil installs no skills.sh).',
      related: ['intake-codex', 'writing-plans', 'projects']
    },
    {
      id: 'writing-plans', name: 'writing-plans', origin: 'superpowers',
      author: 'Jesse Vincent (obra)', license: 'MIT',
      url: 'https://github.com/obra/superpowers',
      install: 'npx skills add obra/superpowers --skill writing-plans',
      domains: ['intake', 'eng'],
      summary: 'Quebra specs em tarefas de 2–5 minutos com caminhos de arquivo exatos e passos de verificação — o plano que qualquer executor (ou subagente) consegue seguir.',
      when: 'Depois do design aprovado, antes de executar trabalho grande.',
      flow: [
        'Liste tarefas de 2–5 minutos',
        'Cada tarefa: arquivos exatos + verificação',
        'Ordene por dependência',
        'Defina critérios de aceitação globais'
      ],
      related: ['brainstorming', 'executing-plans']
    },
    {
      id: 'executing-plans', name: 'executing-plans', origin: 'superpowers',
      author: 'Jesse Vincent (obra)', license: 'MIT',
      url: 'https://github.com/obra/superpowers',
      install: 'npx skills add obra/superpowers --skill executing-plans',
      domains: ['eng'],
      summary: 'Executa o plano em lotes com checkpoints para revisão humana nas fronteiras naturais — progresso sem surpresas.',
      when: 'Durante desenvolvimento guiado por plano.',
      flow: ['Execute um lote', 'Verifique o lote', 'Checkpoint com o humano', 'Próximo lote'],
      related: ['writing-plans', 'subagent-driven-development']
    },
    {
      id: 'test-driven-development', name: 'test-driven-development', origin: 'superpowers',
      author: 'Jesse Vincent (obra)', license: 'MIT',
      url: 'https://github.com/obra/superpowers',
      install: 'npx skills add obra/superpowers --skill test-driven-development',
      domains: ['qa'],
      summary: 'RED-GREEN-REFACTOR com lista de anti-padrões de teste: escreva o teste que falha, veja falhar, implemente o mínimo, refatore. Código escrito antes do teste é deletado.',
      when: 'Para desenvolvimento de qualquer feature com comportamento testável.',
      flow: [
        'Escreva UM teste que falha (RED)',
        'Rode e confirme a falha',
        'Implemente o mínimo (GREEN)',
        'Refatore mantendo verde',
        'Repita'
      ],
      related: ['verification-before-completion', 'theskill']
    },
    {
      id: 'systematic-debugging', name: 'systematic-debugging', origin: 'superpowers',
      author: 'Jesse Vincent (obra)', license: 'MIT',
      url: 'https://github.com/obra/superpowers',
      install: 'npx skills add obra/superpowers --skill systematic-debugging',
      domains: ['eng', 'qa'],
      summary: 'Análise de causa raiz em 4 fases antes de tentar QUALQUER correção — o fim do "chuta e testa".',
      when: 'Quando aparece bug, falha ou comportamento inesperado.',
      flow: [
        'Fase 1: reproduza e observe evidências',
        'Fase 2: forme hipóteses de causa raiz',
        'Fase 3: teste UMA hipótese por vez',
        'Fase 4: corrija a causa, não o sintoma'
      ],
      notes: '~339 mil installs. Combine com Mapa de Contexto para achar os arquivos certos.',
      related: ['mapa-de-contexto', 'verification-before-completion']
    },
    {
      id: 'verification-before-completion', name: 'verification-before-completion', origin: 'superpowers',
      author: 'Jesse Vincent (obra)', license: 'MIT',
      url: 'https://github.com/obra/superpowers',
      install: 'npx skills add obra/superpowers --skill verification-before-completion',
      domains: ['qa'],
      summary: 'Confirma que a correção/entrega funciona DE VERDADE antes de marcar a tarefa como pronta — evidência, não impressão.',
      when: 'Sempre, como último gate antes de dizer "pronto".',
      flow: [
        'Rode os testes/comandos relevantes',
        'Confirme o comportamento real (não o esperado)',
        'Só então declare pronto, com a evidência'
      ],
      related: ['test-driven-development', 'webapp-testing', 'security']
    },
    {
      id: 'requesting-code-review', name: 'code review (requesting + receiving)', origin: 'superpowers',
      author: 'Jesse Vincent (obra)', license: 'MIT',
      url: 'https://github.com/obra/superpowers',
      install: 'npx skills add obra/superpowers --skill requesting-code-review   (e: receiving-code-review)',
      domains: ['qa'],
      summary: 'Checklist pré-revisão, problemas graduados por severidade (críticos bloqueiam) e resposta estruturada a feedback de revisão.',
      when: 'Antes de submeter código e ao processar feedback recebido.',
      flow: [
        'Rode o checklist pré-revisão',
        'Revise contra o plano/spec',
        'Gradue problemas por severidade',
        'Críticos bloqueiam o progresso'
      ],
      related: ['theskill', 'verification-before-completion']
    },
    {
      id: 'subagent-driven-development', name: 'subagent-driven-development', origin: 'superpowers',
      author: 'Jesse Vincent (obra)', license: 'MIT',
      url: 'https://github.com/obra/superpowers',
      install: 'npx skills add obra/superpowers --skill subagent-driven-development',
      domains: ['eng', 'meta'],
      summary: 'Um subagente novo por tarefa, com revisão em 2 estágios (conformidade com a spec + qualidade) — contexto limpo e iteração rápida. Inclui dispatching-parallel-agents para tarefas independentes.',
      when: 'Para executar planos longos sem poluir o contexto principal.',
      flow: [
        'Despache um subagente fresco por tarefa',
        'Revisão estágio 1: conformidade com a spec',
        'Revisão estágio 2: qualidade do código',
        'Aprove ou devolva a tarefa'
      ],
      related: ['writing-plans', 'executing-plans']
    },
    {
      id: 'git-workflow', name: 'git workflow (worktrees + finishing branch)', origin: 'superpowers',
      author: 'Jesse Vincent (obra)', license: 'MIT',
      url: 'https://github.com/obra/superpowers',
      install: 'npx skills add obra/superpowers --skill using-git-worktrees   (e: finishing-a-development-branch)',
      domains: ['infra'],
      summary: 'Isolamento em worktrees para desenvolvimento paralelo e decisão final de merge/PR/keep/discard com limpeza — o ciclo de vida completo da branch.',
      when: 'Ao trabalhar em features paralelas ou fechar uma branch de desenvolvimento.',
      flow: [
        'Crie worktree isolado + rode setup',
        'Confirme testes passando ANTES de começar',
        'Ao final: verifique tudo e ofereça merge/PR/keep/discard'
      ],
      related: ['executing-plans', 'verification-before-completion']
    },
    {
      id: 'writing-skills', name: 'writing-skills', origin: 'superpowers',
      author: 'Jesse Vincent (obra)', license: 'MIT',
      url: 'https://github.com/obra/superpowers',
      install: 'npx skills add obra/superpowers --skill writing-skills',
      domains: ['meta'],
      summary: 'Meta-skill para criar e validar novas skills com disciplina TDD — a skill que ensina a escrever skills testadas.',
      when: 'Ao expandir a biblioteca com skills novas e validadas.',
      flow: ['Escreva a skill', 'Crie casos de trigger', 'Valide com TDD', 'Publique com créditos'],
      related: ['skill-creator', 'find-skills']
    },

    // ── VERCEL ───────────────────────────────────────────────────────
    {
      id: 'find-skills', name: 'find-skills', origin: 'vercel',
      author: 'Vercel Labs', license: 'Ver repositório',
      url: 'https://github.com/vercel-labs/skills/blob/main/skills/find-skills/SKILL.md',
      install: 'npx skills add vercel-labs/skills --skill find-skills',
      domains: ['meta'],
      summary: 'A skill que encontra skills: ensina o agente a descobrir e instalar skills do diretório skills.sh com npx skills find <termo> — a porta de expansão permanente da biblioteca.',
      when: 'Quando a biblioteca não cobre a tarefa: busque uma skill pública antes de improvisar.',
      flow: [
        'Rode npx skills find <termo da tarefa>',
        'Avalie origem, licença e instalação do resultado',
        'Instale com npx skills add <owner>/<repo>',
        'Registre a skill nova no catálogo com créditos'
      ],
      related: ['skill-creator', 'writing-skills']
    },
    {
      id: 'vercel-react-best-practices', name: 'vercel-react-best-practices', origin: 'vercel',
      author: 'Vercel Labs', license: 'MIT',
      url: 'https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices',
      install: 'npx skills add vercel-labs/agent-skills --skill react-best-practices',
      domains: ['eng'],
      summary: '70 regras de performance React/Next.js da engenharia da Vercel, ordenadas por impacto — waterfalls e bundle size primeiro, micro-otimizações por último. Uma regra por arquivo.',
      when: 'Em qualquer trabalho React/Next.js, útil mesmo fora da Vercel.',
      flow: [
        'Carregue o índice de seções',
        'Aplique as regras de maior impacto primeiro',
        'Consulte o arquivo da regra só quando ela se aplicar'
      ],
      notes: '~650 mil installs — a skill mais instalada do ecossistema. Nome de pasta (react-best-practices) difere do frontmatter.',
      related: ['composition-patterns', 'vercel-optimize']
    },
    {
      id: 'web-design-guidelines', name: 'web-design-guidelines', origin: 'vercel',
      author: 'Vercel Labs', license: 'Sem licença declarada',
      url: 'https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines',
      install: 'npx skills add vercel-labs/agent-skills --skill web-design-guidelines',
      domains: ['des', 'qa'],
      summary: 'Revisa código de UI contra as Web Interface Guidelines e reporta em formato enxuto arquivo:linha — acessibilidade, focus, forms, animação, tipografia, imagens, tema, touch e locale.',
      when: 'Como auditoria de UI antes de entregar qualquer interface.',
      flow: [
        'Rode a revisão sobre o código de UI',
        'Receba findings em arquivo:linha',
        'Corrija por severidade e re-verifique'
      ],
      notes: 'As regras vivem em vercel-labs/web-interface-guidelines (MIT). Sem licença no frontmatter: use como referência.',
      related: ['design', 'frontend-design']
    },
    {
      id: 'composition-patterns', name: 'vercel-composition-patterns', origin: 'vercel',
      author: 'Vercel Labs', license: 'MIT',
      url: 'https://github.com/vercel-labs/agent-skills/tree/main/skills/composition-patterns',
      install: 'npx skills add vercel-labs/agent-skills --skill composition-patterns',
      domains: ['eng'],
      summary: 'Padrões de composição React que escalam: compound components, lifting state, children vs render props e fuga da proliferação de props booleanas — com React 19 incluído.',
      when: 'Ao refatorar componentes React que estão crescendo mal.',
      flow: ['Identifique o cheiro (props booleanas, estado espalhado)', 'Escolha o padrão de composição', 'Refatore mantendo a API legível'],
      related: ['vercel-react-best-practices']
    },
    {
      id: 'deploy-to-vercel', name: 'deploy-to-vercel', origin: 'vercel',
      author: 'Vercel Labs', license: 'Sem licença declarada',
      url: 'https://github.com/vercel-labs/agent-skills/tree/main/skills/deploy-to-vercel',
      install: 'npx skills add vercel-labs/agent-skills --skill deploy-to-vercel',
      domains: ['infra'],
      summary: 'Deploy para Vercel sempre como preview (produção só se pedirem): reúne 4 fatos primeiro e escolhe entre 6 rotas documentadas, incluindo upload sem autenticação para agentes em sandbox.',
      when: 'Ao publicar projetos web — o caminho gratuito mais direto.',
      flow: ['Reúna: projeto, framework, auth CLI, alvo', 'Escolha a rota (linked? auth? sandbox?)', 'Deploy como preview', 'Reporte a URL'],
      related: ['vercel-optimize', 'vercel-cli-with-tokens']
    },
    {
      id: 'react-view-transitions', name: 'vercel-react-view-transitions', origin: 'vercel',
      author: 'Vercel Labs', license: 'MIT',
      url: 'https://github.com/vercel-labs/agent-skills/tree/main/skills/react-view-transitions',
      install: 'npx skills add vercel-labs/agent-skills --skill react-view-transitions',
      domains: ['mid', 'eng'],
      summary: 'View Transition API do React a fundo: componente ViewTransition, shared elements, pseudo-elementos CSS e integração com next/link — com 4 arquivos de receitas.',
      when: 'Para animar rotas, elementos compartilhados e enter/exit com a API nativa.',
      flow: ['Escolha o tipo de transição', 'Use as receitas prontas', 'Respeite prefers-reduced-motion'],
      related: ['motion']
    },
    {
      id: 'vercel-optimize', name: 'vercel-optimize', origin: 'vercel',
      author: 'Vercel Labs', license: 'Sem licença declarada',
      url: 'https://github.com/vercel-labs/agent-skills/tree/main/skills/vercel-optimize',
      install: 'npx skills add vercel-labs/agent-skills --skill vercel-optimize',
      domains: ['infra'],
      summary: 'Auditoria de custo e performance de projetos já deployados: métricas primeiro, investigação só onde os números apontam, recomendações ranqueadas com citações.',
      when: 'Quando um projeto Vercel está caro ou lento — sem varrer tudo às cegas.',
      flow: ['Colete métricas/uso/config', 'Investigue só rotas e arquivos apontados', 'Ranqueie recomendações com evidência'],
      notes: 'Inclui scripts que o agente executa.',
      related: ['deploy-to-vercel', 'vercel-react-best-practices']
    },
    {
      id: 'writing-guidelines', name: 'writing-guidelines', origin: 'vercel',
      author: 'Vercel Labs', license: 'Sem licença declarada',
      url: 'https://github.com/vercel-labs/agent-skills/tree/main/skills/writing-guidelines',
      install: 'npx skills add vercel-labs/agent-skills --skill writing-guidelines',
      domains: ['esc'],
      summary: 'Diretrizes de escrita para produto e comunicação: clareza, tom e concisão no padrão Vercel.',
      when: 'Ao escrever textos de produto, docs e comunicação.',
      flow: ['Aplique as diretrizes de tom', 'Corte enchimento', 'Revise clareza'],
      related: ['internal-comms', 'doc-coauthoring']
    },
    {
      id: 'agent-browser', name: 'agent-browser', origin: 'vercel',
      author: 'Vercel Labs', license: 'Ver repositório',
      url: 'https://github.com/vercel-labs/agent-browser',
      install: 'npx skills add vercel-labs/agent-browser',
      domains: ['qa', 'infra'],
      summary: 'CLI de automação de navegador para agentes: navegação, ações em formulários, extração, screenshots e QA/teste de apps.',
      when: 'Quando o agente precisa ver e operar um navegador de verdade.',
      flow: ['Abra a URL alvo', 'Execute a ação (clique, form, extração)', 'Capture evidência (screenshot)'],
      related: ['webapp-testing', 'web-design-guidelines']
    },
    {
      id: 'react-native-skills', name: 'vercel-react-native-skills', origin: 'vercel',
      author: 'Vercel Labs', license: 'MIT',
      url: 'https://github.com/vercel-labs/agent-skills/tree/main/skills/react-native-skills',
      install: 'npx skills add vercel-labs/agent-skills --skill react-native-skills',
      domains: ['eng'],
      summary: 'Práticas de React Native/Expo: performance de listas, layout e safe areas, Reanimated e gestos, imagens, estado e estrutura monorepo — 36 regras em arquivos.',
      when: 'Em desenvolvimento mobile com RN/Expo.',
      flow: ['Carregue a seção relevante', 'Aplique a regra', 'Verifique no device/emulador'],
      related: ['vercel-react-best-practices']
    },
    {
      id: 'vercel-cli-with-tokens', name: 'vercel-cli-with-tokens', origin: 'vercel',
      author: 'Vercel Labs', license: 'Sem licença declarada',
      url: 'https://github.com/vercel-labs/agent-skills/tree/main/skills/vercel-cli-with-tokens',
      install: 'npx skills add vercel-labs/agent-skills --skill vercel-cli-with-tokens',
      domains: ['infra'],
      summary: 'Opera o CLI da Vercel com access token em vez de login interativo: link, deploy, env vars, logs de build/runtime e domínios.',
      when: 'Para agentes em CI/sandbox que não podem fazer login interativo.',
      flow: ['Localize o token', 'Escolha o team', 'Link + deploy', 'Leia logs/env por token'],
      notes: 'Trate tokens como segredo: nunca commitar.',
      related: ['deploy-to-vercel']
    },

    // ── GITHUB ───────────────────────────────────────────────────────
    {
      id: 'context-map', name: 'context-map', origin: 'github',
      author: 'GitHub (awesome-copilot)', license: 'Ver repositório',
      url: 'https://github.com/github/awesome-copilot',
      install: 'npx skills add github/awesome-copilot --skill context-map',
      domains: ['eng', 'meta'],
      summary: 'Gera o mapa de todos os arquivos relevantes a uma tarefa ANTES de implementar: arquivos a modificar, dependências, testes afetados, padrões de referência e checklist de risco.',
      when: 'Como passo pré-implementação para não perder dependências nem causar efeitos colaterais.',
      flow: [
        'Busque os arquivos relacionados à tarefa',
        'Identifique dependências diretas (imports/exports)',
        'Ache os testes afetados e padrões existentes',
        'Preencha o checklist de risco (API pública, migrações, config)',
        'Não implemente até o mapa ser revisado'
      ],
      notes: 'A referência externa do padrão usado na skill nativa Mapa de Contexto.',
      related: ['mapa-de-contexto', 'writing-plans']
    }
  ],

  // ── Conteúdo embutido ───────────────────────────────────────────────
  agentsMd: [
'# AGENTS.md — Códex',
'',
'Porta de entrada do agente. Este arquivo NÃO contém todo o conhecimento — ele ensina como consultar a biblioteca Códex e como trabalhar com o usuário. O conhecimento especializado vive nas skills, carregadas sob demanda.',
'',
'## Regras de ouro',
'',
'1. Nunca chute em tarefa ambígua — rode o Intake primeiro (biblioteca/intake.md).',
'2. Consulte sob demanda — busque a skill certa para a tarefa; não carregue o catálogo inteiro no contexto.',
'3. Pergunte em UMA mensagem — no máximo 5 perguntas numeradas, cada uma com um padrão proposto.',
'4. Proponha skills antes de ativar — o usuário escolhe (números, "todas" ou "nenhuma").',
'5. Verifique antes de dizer pronto — rode os gates/testes da skill; prova real, não impressão.',
'6. Dê crédito — conteúdo de terceiros mantém autoria, link e licença.',
'',
'## Fluxo padrão de uma tarefa',
'',
'1. Classificar a mensagem do usuário: clara × ambígua.',
'2. Consultar o catálogo (data.js ou index.html) e selecionar 2–4 skills candidatas pelo domínio.',
'3. Se ambígua: Intake — UMA mensagem com perguntas + skills propostas.',
'4. Se projeto existente/grande: Mapa de Contexto (biblioteca/mapa-de-contexto.md) antes de ler arquivos.',
'5. Plano curto aprovado (objetivo, restrições, entrega, pronto-quando) → executar.',
'6. Gates de verificação → entregar com evidência (teste rodado, comando, print).',
'',
'## Template de intake (adaptar, não inflar)',
'',
'    Antes de começar, 4 perguntas rápidas — responda só o que importa:',
'    1. Objetivo: minha leitura é "<leitura do agente>". Confirma ou corrige?',
'    2. Restrições: prazo, stack, orçamento, o que NÃO pode? (padrão: nenhuma)',
'    3. Entrega: o que você recebe no fim? (padrão: <entrega mais provável>)',
'    4. Pronto quando: como saberemos que ficou bom? (padrão: <critério objetivo>)',
'',
'    Skills sugeridas — responda com números, "todas" ou "nenhuma":',
'    [1] <skill> — <porquê em até 5 palavras>',
'    [2] <skill> — <porquê em até 5 palavras>',
'',
'    Sem resposta, sigo com os padrões acima.',
'',
'## Como consultar a biblioteca',
'',
'- Catálogo: data.js — os campos when (gatilho), domains (área), flow (passos) e notes (riscos/licença) dizem quando e como usar cada skill.',
'- Interface: index.html — busca por texto, domínio e origem; aba Créditos lista fontes, autores e licenças.',
'- Skills nativas: biblioteca/intake.md e biblioteca/mapa-de-contexto.md.',
'- Instalação de skills externas: npx skills add <owner>/<repo> [--skill <nome>]. Revise scripts antes de executar e confira a licença.',
'',
'## Política de qualidade',
'',
'- Prefira poucas skills relevantes a muitas carregadas.',
'- Skill sem licença declarada: use como referência; não redistribua os arquivos.',
'- Skills com scripts: leia o script antes de rodar.',
'- Conflito entre skills: vence a mais específica para o domínio; registre a decisão.',
'',
'## Fontes e créditos',
'',
'Ver a aba Créditos — autores, repositórios, licenças e data de verificação. Resumos em português são curadoria deste projeto e não substituem os originais.'
  ].join('\n'),

  // ── Regras do Laboratório de Intake ─────────────────────────────────
  intakeRules: [
    { re: /(site|landing|p[áa]gina|homepage|portf[óo]lio|blog)/i, guess: 'construir um site/página web', skills: ['design', 'frontend-design', 'web-design-guidelines'], domains: ['des', 'eng'], defaultDeliver: 'página publicada e responsiva', defaultDone: 'abre sem erro em desktop e mobile' },
    { re: /(react|next\.?js|componente|hook)/i, guess: 'trabalho em React/Next.js', skills: ['vercel-react-best-practices', 'composition-patterns'], domains: ['eng'], defaultDeliver: 'código rodando no projeto', defaultDone: 'build passa e componente funciona' },
    { re: /(anima[çc][ãa]o|animar|motion|transi[çc][ãa]o|microinter)/i, guess: 'adicionar movimento/animação com intenção', skills: ['motion', 'react-view-transitions'], domains: ['des', 'mid'], defaultDeliver: 'animação implementada', defaultDone: '60fps e respeita prefers-reduced-motion' },
    { re: /(seguran[çc]a|vulnerab|hack|login|auth|senha|auditor|invas)/i, guess: 'endurecer/auditar segurança', skills: ['security', 'verification-before-completion'], domains: ['sec'], defaultDeliver: 'auditoria + correções aplicadas', defaultDone: 'requisições reais de ataque bloqueadas' },
    { re: /(test|bug|erro|quebrad|falha|debug|n[ãa]o funciona)/i, guess: 'corrigir um problema e provar a correção', skills: ['systematic-debugging', 'test-driven-development', 'verification-before-completion'], domains: ['qa', 'eng'], defaultDeliver: 'correção com teste de regressão', defaultDone: 'teste falhava antes, passa agora' },
    { re: /(pesquis|artigo|fontes|dados|estudo|refer[êe]ncia|levanta)/i, guess: 'pesquisar com fontes confiáveis', skills: ['research', 'discernment-nudge'], domains: ['pesq'], defaultDeliver: 'síntese com citações', defaultDone: 'cada afirmação importante tem fonte' },
    { re: /(v[íi]deo|edit|corte|legend|ffmpeg|short|reels)/i, guess: 'editar/produzir vídeo', skills: ['video'], domains: ['mid'], defaultDeliver: 'arquivo final exportado', defaultDone: 'ffprobe válido + sync de áudio conferido' },
    { re: /(3d|modelo|blender|mesh|cad|glb|gltf)/i, guess: 'criar/validar modelo 3D', skills: ['threed'], domains: ['mid'], defaultDeliver: 'modelo validado nos gates', defaultDone: 'malha manifold, unidades e orçamento ok' },
    { re: /(projeto|app|aplicativ|sistema|produto|ideia|criar|come[çc]ar|planej|montar)/i, guess: 'tirar uma ideia do papel com método', skills: ['projects', 'brainstorming', 'writing-plans'], domains: ['intake', 'eng'], defaultDeliver: 'projeto scaffoldado e rodando', defaultDone: 'smoke test passa' },
    { re: /(c[óo]digo|refator|fun[çc][ãa]o|api|backend|script|programa|classe)/i, guess: 'escrever/melhorar código', skills: ['theskill', 'context-map'], domains: ['eng'], defaultDeliver: 'código com testes', defaultDone: 'testes passam e review sem críticos' },
    { re: /(deploy|publicar|vercel|produ[çc][ãa]o|hosped)/i, guess: 'publicar o projeto', skills: ['deploy-to-vercel', 'vercel-optimize'], domains: ['infra'], defaultDeliver: 'deploy em preview', defaultDone: 'URL abre sem erro' },
    { re: /(escrev|texto|documenta[çc][ãa]o|post|e-?mail|comunica|copy)/i, guess: 'escrever um texto/comunicado', skills: ['writing-guidelines', 'doc-coauthoring', 'internal-comms'], domains: ['esc'], defaultDeliver: 'texto final revisado', defaultDone: 'aprovado por você na revisão' },
    { re: /(pdf|docx|word|excel|planilha|pptx|powerpoint|slide)/i, guess: 'gerar/editar documento', skills: ['documentos-office'], domains: ['doc'], defaultDeliver: 'arquivo no formato pedido', defaultDone: 'arquivo abre e confere' },
    { re: /(reposit[óo]rio|codebase|entender o (c[óo]digo|projeto)|onboard|legado|projeto grande|mapa)/i, guess: 'entender um projeto existente sem ler tudo', skills: ['mapa-de-contexto', 'context-map'], domains: ['eng'], defaultDeliver: 'MAPA.md na raiz', defaultDone: 'mapa aponta os arquivos das próximas tarefas' },
    { re: /(skill|agente|prompt|claude|mcp|chatgpt|gemini)/i, guess: 'trabalho com agentes/skills', skills: ['skill-creator', 'find-skills', 'mcp-builder'], domains: ['meta'], defaultDeliver: 'skill/validação entregue', defaultDone: 'trigger testado e licenciado certo' },
    { re: /(marca|brand|tema|identidade|logo)/i, guess: 'aplicar identidade de marca', skills: ['theme-factory', 'brand-guidelines', 'design'], domains: ['des'], defaultDeliver: 'tema aplicado nas peças', defaultDone: 'tokens de marca consistentes' },
    { re: /(imagem|arte|poster|p[ôo]ster|ilustra|gr[áa]fico|capa)/i, guess: 'criar peça visual', skills: ['canvas-design', 'algorithmic-art', 'design'], domains: ['mid', 'des'], defaultDeliver: 'arte exportada', defaultDone: 'aprovada por você' },
    { re: /(mobile|android|ios|celular|react native|expo)/i, guess: 'trabalho mobile', skills: ['react-native-skills'], domains: ['eng'], defaultDeliver: 'app rodando no emulador', defaultDone: 'fluxo crítico testado' }
  ],
  intakeFallback: { guess: 'ainda não está claro para mim', skills: ['intake-codex', 'brainstorming', 'discernment-nudge'], domains: ['intake'], defaultDeliver: 'o que você definir na pergunta 3', defaultDone: 'o que você definir na pergunta 4' }
};

if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
