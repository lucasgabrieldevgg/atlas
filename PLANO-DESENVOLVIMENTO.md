> **ARCHIVE — historical document, not current rules.** The canonical entry is `AGENTS.md`; version history is `CHANGELOG.md`. Kept for provenance.

# ATLAS — Plano de desenvolvimento para correção e estruturação

> Base: auditoria executada em 2026-12-05 sobre o pacote recebido (`workspace-01a223d9…zip`).
> Todo achado abaixo foi reproduzido neste ambiente. Onde não foi possível testar, está marcado **NÃO VERIFICADO**.
> Esforços são relativos (S/M/L), não compromissos de prazo.

---

## 1. Resumo executivo

O projeto **não está quebrado** — o núcleo funciona. O que existe hoje é um produto em estágio 0.3.0 com:

- **1 falha de segurança reproduzível** (leitura de arquivo fora do pack via symlink).
- **3 inconsistências entre o que o site promete e o que o código faz** (`--json`, catálogo, `mcp-config`).
- **~10 lacunas de acessibilidade/resiliência** no `index.html`.
- **Ausência total de rede de proteção**: sem git, sem CI, sem teste automatizado, sem validação do site.

O padrão dos problemas indica que o agente anterior entregou *conteúdo* bem-feito (protocolos, módulos Web Studio, matriz DEMO estão muito bons), mas não fechou a *engenharia*: não criou verificação automática, não reconciliou site ↔ pack, e deixou código morto e duplicado.

**Conclusão prática:** antes de adicionar qualquer funcionalidade nova, é preciso fechar 3 frentes: (A) corrigir a falha de leitura, (B) criar uma fonte única de verdade e uma verificação que rode sozinha, (C) reconciliar site ↔ pack. Sem (B), tudo que for corrigido depois volta a divergir.

---

## 2. Estado verificado (o que está OK e não deve ser mexido)

| Verificação | Comando | Resultado |
|---|---|---|
| Validação do pack | `python3 scripts/validate_agent_pack.py` | ✅ passa (17 arquivos, índice, catálogo, links Markdown) |
| Índice é idempotente | `python3 scripts/build_knowledge_index.py` + diff | ✅ byte-a-byte idêntico |
| ZIP é fiel ao pack | comparação de 39 arquivos | ✅ 0 diferenças, estrutura raiz correta |
| `atlas.py verify` | `python3 bin/atlas.py verify` | ✅ PASS (22 checks) |
| Servidor MCP | `initialize` / `tools/list` / `tools/call` / `ping` / `resources/list` | ✅ 6 tools, stdout limpo (só JSON-RPC), logs em stderr |
| MCP rejeita traversal | `atlas_read` com `../../etc/passwd` | ✅ retorna `Not found`, não vaza |
| Links locais do site | 23 hrefs via HTTP | ✅ 23/23 |
| Links externos | 11 URLs | ✅ 11/11 HTTP 200 |
| HTML bem formado | parser + checagem de aninhamento | ✅ sem tags desbalanceadas, 1 `h1`, sem ids duplicados |
| JS sintaxe | `node --check` (inline + app.js + data.js) | ✅ |
| Paleta principal | contraste WCAG | ✅ `text-primary` 16.8:1, `text-secondary` 8.9:1, acentos 7.6–8.9:1 |
| Gramática Python 3.8 | `ast.parse(feature_version=(3,8))` | ✅ `atlas.py` e `atlas-mcp.py` (têm `from __future__ import annotations`) |

**Regra:** nenhuma tarefa abaixo pode quebrar os itens desta tabela. Cada fase termina re-executando essa lista.

---

## 3. Defeitos encontrados (evidência + correção proposta)

### P0 — Bloqueadores

#### P0-1 · Leitura de arquivo fora do pack via symlink
**Severidade:** alta (contradiz a promessa central "read-only over pack files").

**Evidência reproduzida:**
```
ln -sf /etc/passwd agent-pack/knowledge/leak.md
rm agent-pack/index/knowledge-index.json        # força o fallback de scan
python3 bin/atlas.py read knowledge/leak.md
→ root:x:0:0:root:/root:/bin/bash ...
```

**Causa:** `atlas.py:180` `scan_pack()` usa `pack.rglob("*.md")` e indexa symlinks. `atlas.py:247` `api_read()` lê `(pack / e["path"])` **sem** aplicar `within()` no caminho do índice; o guard `within()` só existe no ramo do `candidate` (linha 254).

**Correção:**
1. Em `scan_pack()`: descartar `p.is_symlink()` e validar `within(p, pack)`.
2. Em `api_read()`: aplicar `within()` **e** `not is_symlink()` ao caminho vindo do índice, não só ao `candidate`.
3. Excluir diretórios ruidosos do scan (`node_modules`, `.git`, `__pycache__`) — hoje um `node_modules` dentro do pack entra no índice (reproduzido).
4. Teste de regressão: symlink para `/etc/passwd` deve retornar erro, com e sem índice.

**Aceite:** o caso acima falha nos dois modos (com e sem índice), e o teste fica no repositório.

---

#### P0-2 · `--json` não funciona nos subcomandos `skills`
**Severidade:** média-alta (o site afirma o contrário).

**Evidência:** `index.html:1008` diz `# every command also accepts --json`. Mas:
```
python3 bin/atlas.py skills list --json  → usage error (exit 2)
python3 bin/atlas.py skills find "motion" --json → usage error (exit 2)
python3 bin/atlas.py skills --json list  → funciona
```
**Causa:** `atlas.py:415-420` — `--json` está no parser `skills`, não nos subparsers `find`/`list`.

**Correção:** mover/adicionar `--json` nos subparsers `sf` e `list` (aceitar as duas posições). Alternativa mais barata: corrigir o texto do site para `skills --json list`. **Preferir corrigir o código** — a promessa "every command" é melhor que a exceção.

**Aceite:** os 3 comandos retornam JSON válido; teste cobre todos.

---

#### P0-3 · `mcp-config` emite caminho absoluto da máquina
**Severidade:** média (é o próximo passo já registrado no próprio export do projeto).

**Evidência:** `atlas.py:490` gera `"args": ["/root/Documents/.../agent-pack/bin/atlas-mcp.py"]`. Se o usuário colar isso no host dele, o caminho não existe. Além disso, `atlas-mcp.py:163` só aceita `--pack=CAMINHO`, não `--pack CAMINHO` — assimétrico com o CLI.

**Correção:**
1. `mcp-config` passa a emitir caminho **relativo** (`bin/atlas-mcp.py`) + instrução de `cwd`, e uma flag `--absolute` para quem quiser o caminho real.
2. `atlas-mcp.py` aceita as duas formas (`--pack=X` e `--pack X`), reaproveitando o parser do CLI.
3. Documentar em `knowledge/agent-systems/local-runtime.md` os dois cenários (mesmo diretório / caminho absoluto).

**Aceite:** o JSON gerado funciona em uma cópia do pack em outro diretório.

---

#### P0-4 · Site e pack divergem no catálogo
**Severidade:** alta para a regra do repositório ("the pack is normative, the site summarizes and links to it").

**Evidência:**

| Item | No site | No pack |
|---|---|---|
| `vercel-agent-skills` | ❌ ausente | ✅ presente |
| `Adaptive Task Intake`, `Project Context Map`, `Security & Secret Sanitization`, `Task-Appropriate Verification` | ✅ presentes (ATLAS Core) | ❌ ausentes |
| Total | 9 | 6 |

Além disso, o site **nunca exibe o campo `license`/`risk`** do catálogo, e `motion` está como `NOT VERIFIED — no LICENSE could be confirmed` no pack, mas aparece como card normal no site. A tabela de créditos tem a ressalva, o card não.

**Correção:**
1. Decidir a taxonomia: catálogo do pack contém **apenas Skills de terceiros** (6) e o site adiciona os **protocolos ATLAS** como categoria separada, ou o pack incorpora os 4 protocolos no catálogo.
2. Gerar o `CATALOG_ITEMS` do site a partir de `catalog/skills.json` (script de build), em vez de manter duas listas à mão.
3. Exibir `license` e `risk` no card, com destaque visual para `NOT VERIFIED`.

**Aceite:** um script compara site ↔ pack e falha se divergirem.

---

### P1 — Estruturais

#### P1-1 · Site sem rede de proteção (sem git, CI ou testes)
- Não há `.git`, `.github/`, `package.json`, config de deploy, `LICENSE` na raiz.
- `scripts/validate_agent_pack.py` **não olha o site** — não valida `index.html`, links, catálogo nem contraste.
- `evals/manager-cases.json` tem 13 casos e um `grading_note`, mas **não existe runner**.

**Correção:** Fase 1 do plano (ver §4). É o item que impede a regressão de tudo o mais.

#### P1-2 · Conteúdo do catálogo só existe via JavaScript
`index.html:907` → `<div class="registry-grid" id="registryGrid"><!-- Injected via JavaScript --></div>`, sem `<noscript>`.
Se o JS falhar, a seção "Curated Agent Skills" fica **vazia**. Para um site cujo argumento é "funciona sem serviço online", isso é contraditório.
**Correção:** renderizar os 9 cards no HTML e usar JS só para filtrar (progressive enhancement).

#### P1-3 · Conteúdo pode ficar invisível permanentemente
`index.html:1439-1440`: adiciona a classe `motion-ready` (que aplica `opacity:0` a vários blocos) **antes** de instanciar `IntersectionObserver`, sem feature check. Em navegador sem IO, a exceção deixa o conteúdo oculto para sempre. Também viola a regra "avoid hiding essential content".
**Correção:** só adicionar `motion-ready` se `'IntersectionObserver' in window`; fallback = tudo visível.

#### P1-4 · Navegação mobile inexistente
`index.html:528`: `nav.nav-links { display: none }` em ≤980px, sem menu substituto. Em mobile o usuário perde as 7 âncoras.
**Correção:** menu colapsável acessível (`<button aria-expanded>`, foco gerenciado) ou nav em lista vertical.

#### P1-5 · `:root` duplicado e tokens mortos
- `index.html:13` (paleta neon ciano) é **totalmente sobrescrito** por `index.html:538` (paleta bronze). Sobrevivem do primeiro bloco apenas `--font-sans`, `--font-mono`, `--max-w`.
- Tokens com 0 usos: `--accent-indigo`, `--bg-highlight`, `--accent-emerald-dim`.
**Correção:** consolidar em um único `:root`, remover tokens mortos, e deixar um comentário de direção de arte.

#### P1-6 · Código morto e UI enganosa
- `showToast()` (`index.html:1374`) nunca é chamada; `#toast` (`:1130`) contém o texto "Copied to clipboard" sem nenhuma funcionalidade de cópia.
- `.section-content`, `.token-box`, `.comment`, `.MD` são CSS sem markup correspondente.
- `app.js` (27 KB), `data.js` (55 KB), `styles.css` (13 KB) e `biblioteca/` têm **zero referências** a partir do `index.html`.
**Correção:** remover `showToast`/`#toast` e o CSS morto; decidir o destino do legado (ver Decisão D3).

#### P1-7 · Acessibilidade (lista fechada)
Medido no `index.html`:
- `<main>`: **0** → sem landmark principal.
- Skip link: **ausente**.
- Input de busca (`:896`): sem `<label>` nem `aria-label` — só `placeholder`.
- `<canvas id="motion-canvas">` (`:679`): decorativo, sem `aria-hidden="true"`.
- Atributos `aria-*`: **0** no documento inteiro.
- Hierarquia de headings: `h2` em `:823` salta para `h4` em `:835`.
- `<table class="credits-table">`: sem `<caption>`.
- `:focus-visible`: **0** ocorrências (só um `:focus` genérico).
- Contraste de `--text-muted` (#81786a), usado **21 vezes**:

| Fundo | Razão | Situação |
|---|---|---|
| canvas `#0b0a09` | 4.55 | ✅ AA |
| surface `#12110f` | 4.34 | ❌ |
| subtle `#191714` | 4.11 | ❌ |
| elevated `#211e19` | 3.82 | ❌ |
| highlight `#2b261e` | 3.45 | ❌ |

Candidato que resolve todos os fundos: `#9a9081` (6.00 / 5.28 / 4.78 nos piores casos).

#### P1-8 · Versão e data espalhadas em 4 lugares
`atlas.py:30-31`, `build_knowledge_index.py:17-18`, `README.md:51-52`, `catalog/skills.json:2`. O campo `"generated"` do índice é a constante `SNAPSHOT`, não a data real de geração.
**Correção:** `agent-pack/version.json` como fonte única; os demais consomem/derivam.

#### P1-9 · Validação incompleta
- `REQUIRED` do `atlas.py:33` tem 15 itens; o validador tem 17 (inclui `evals/` e `local-runtime.md`). `atlas.py verify` não checa o que o validador checa.
- Apenas `atlas-consult/SKILL.md` tem frontmatter validado; `atlas-web-studio/SKILL.md` não.
- `scripts/validate_agent_pack.py:10` usa `errors: list[str]` **sem** `from __future__ import annotations` → em Python 3.8 real isso é `TypeError` em tempo de execução. O site anuncia "Python 3.8+", então é uma inconsistência real (o validador roda no PC do dev, não no pack, mas a promessa é pública).

---

### P2 — Qualidade / operação

| # | Item | Evidência | Correção |
|---|---|---|---|
| P2-1 | Link para diretório com ponto (`.agents`) | `index.html:920` → `agent-pack/.agents/.../SKILL.md` | Hospedagem estática costuma ignorar dotfiles (o `ignore` default do Firebase Hosting é `**/.*`). **NÃO VERIFICADO em produção.** Solução: publicar cópia em `agent-pack/skills/...` ou renomear a pasta no pacote distribuído. |
| P2-2 | Sem metadados sociais/favicon/canonical | `og:*` = 0, favicon = 0, canonical = 0 | Adicionar `og:title/description/image`, favicon e canonical ao publicar. |
| P2-3 | Barra de progresso pode gerar `NaN` | `index.html:1457` divide por `scrollHeight - clientHeight` | Guardar `height > 0`. |
| P2-4 | Eval sem runner | `evals/manager-cases.json` (13 casos) | Script mínimo que roda os casos e grava evidência; sem ele a pasta é só documentação. |
| P2-5 | Sem política de release | — | Definir: o que muda versão minor vs patch; atualizar `README`, `version.json`, índice e ZIP no mesmo commit. |
| P2-6 | Licença da raiz ausente | `agent-pack/LICENSE` é CC BY 4.0; raiz sem `LICENSE` | Criar `LICENSE` na raiz com o mesmo CC BY 4.0 + ressalva de terceiros. |

---

## 4. Plano por fases

Dependências: **F0 → F1 → (F2 ∥ F3 ∥ F4) → F5**.

### F0 · Congelar o estado atual (S)
Sem isso não há como provar que uma correção não quebrou nada.

1. `git init` + primeiro commit do estado atual (incluindo `agent-pack.zip`).
2. Criar `scripts/check_all.sh` que roda, em sequência: validador do pack, `atlas.py verify`, rebuild do índice, comparação ZIP↔pasta.
3. Registrar o "baseline" (saída atual dos checks) para comparar depois.

**Pronto quando:** `bash scripts/check_all.sh` roda do zero e sai com código 0.

---

### F1 · Segurança e coerência do runtime (M) ← bloqueia o resto

1. P0-1 — symlink/scan/`within()` + teste de regressão.
2. P0-2 — `--json` em `skills find|list` + teste.
3. P0-3 — `mcp-config` portátil + `--pack` simétrico no MCP.
4. P2-3 — guarda de divisão por zero.

**Pronto quando:** os 4 casos viram testes automatizados em `scripts/test_runtime.py` (stdlib `unittest`, sem dependências) e `check_all.sh` os executa.

---

### F2 · Fonte única de verdade + build do site (M)

1. P1-8 — `agent-pack/version.json`; `atlas.py`, `build_knowledge_index.py` e README leem dele.
2. P0-4 — script `scripts/sync_site_catalog.py` que lê `catalog/skills.json` e injeta/valida o `CATALOG_ITEMS` do `index.html`.
3. P1-9 — unificar `REQUIRED` entre validador e `verify`; validar os dois `SKILL.md`; remover `list[str]`.
4. Exibir `license` e `risk` no card.

**Pronto quando:** alterar o catálogo do pack e rodar o script atualiza o site; divergência manual faz o check falhar.

---

### F3 · Acessibilidade e resiliência do site (M)

1. P1-7 completo (main, skip link, label, aria-hidden no canvas, h2→h3, caption, focus-visible, `--text-muted` → `#9a9081`).
2. P1-4 — nav mobile.
3. P1-3 — feature check do IntersectionObserver + fallback visível.
4. P1-2 — cards no HTML, JS só filtra; `<noscript>`.
5. P1-6 — remover `showToast`/`#toast` e CSS morto.

**Pronto quando:** teste automatizado de contraste passa em todos os pares usados; navegação por teclado percorre header → main → seções; desligar JS ainda mostra o catálogo.

---

### F4 · Limpeza e decisão sobre o legado (S)

1. P1-5 — consolidar `:root` e remover tokens mortos.
2. D3 (decisão do usuário) sobre `app.js` / `data.js` / `styles.css` / `biblioteca/`.
3. P2-6 — `LICENSE` na raiz.

**Pronto quando:** `index.html` tem um único `:root`; nenhum arquivo do repo é órfão sem justificativa registrada.

---

### F5 · Operação e publicação (M)

1. P1-1 — CI mínimo (GitHub Actions ou script local) rodando `check_all.sh` a cada push.
2. P2-1 — resolver link de `.agents` antes de publicar.
3. P2-2 — metadados, favicon, canonical.
4. P2-4 — runner de evals (opcional, mas é o que transforma `evals/` em algo real).
5. Publicar como 0.3.1 (correções) ou 0.4.0 (se F2 mudar o formato do catálogo).

---

## 5. Ordem recomendada de execução (visão de 2 semanas)

| Ordem | Fase | Entrega |
|---|---|---|
| 1 | F0 | Repo + `check_all.sh` + baseline |
| 2 | F1 | 4 correções de runtime + testes |
| 3 | F2 | Fonte única de verdade + catálogo sincronizado |
| 4 | F3 | Acessibilidade + resiliência |
| 5 | F4 | Limpeza + licença |
| 6 | F5 | CI + publicação |

**Se só houver tempo para uma coisa:** F0 + F1. São as únicas que impedem vazamento e que criam a rede de proteção que faz o resto valer a pena.

---

## 6. Decisões que preciso de você

| # | Decisão | Opções | Impacto |
|---|---|---|---|
| **D1** | O catálogo do pack inclui os 4 protocolos ATLAS ou só Skills de terceiros? | (a) pack = terceiros, site = terceiros + protocolos com selo; (b) pack incorpora os 4 no catálogo | Define se o site pode ser gerado do pack ou precisa de merge |
| **D2** | `mcp-config` deve emitir caminho relativo (exige `cwd`) ou absoluto (exige `--absolute`)? | (a) relativo por padrão; (b) absoluto por padrão | Portabilidade vs simplicidade de cópia |
| **D3** | O que fazer com `app.js`, `data.js`, `styles.css`, `biblioteca/`? | (a) remover; (b) mover para `legacy/`; (c) manter | ~95 KB de código sem referência |
| **D4** | Publicar em Firebase Hosting? | (a) sim, agora; (b) depois das fases F0–F3 | Ativa a checagem P2-1 (dotfiles) |
| **D5** | Versão da entrega | (a) 0.3.1 (só correções); (b) 0.4.0 (catálogo muda de formato) | Comunicação com quem já baixou o pack |

---

## 7. O que NÃO foi verificado aqui

Para não repetir o erro apontado no `AGENTS.md` ("do not claim a check was run unless it was"):

- **Nenhum teste em navegador real.** Não há Chromium/Puppeteer neste ambiente. Toda a análise de layout/motion é estrutural (CSS/HTML/JS estático), não visual. Não sei como fica em 360 px de largura de verdade.
- **Nenhum teste de leitor de tela** (NVDA/VoiceOver/Orca).
- **Nenhum cliente MCP real** (Cursor, Claude Desktop, Codex CLI). O servidor foi testado só por pipes JSON-RPC.
- **Nenhum teste de deploy** — o risco dos dotfiles em hosting estático é inferido da documentação, não reproduzido.
- **Acesso a internet** só para HEAD nos 10 links externos; conteúdo e licenças dos repositórios de terceiros **não** foram reauditados.

Cada um desses vira um item de verificação na fase correspondente, com evidência registrada — não antes.
