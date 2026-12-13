> **ARCHIVE — historical document, not current rules.** The canonical entry is `AGENTS.md`; version history is `CHANGELOG.md`. Kept for provenance.

# ATLAS — Relatório de entrega

> Executado em 2026-12-05. Complementa `PLANO-DESENVOLVIMENTO.md`, que descreveu
> os problemas; este arquivo registra **o que foi feito e o que foi verificado**.
> Estado: **0.4.0**, árvore limpa, suíte verde.

---

## 1. Placar

| Fase | Escopo | Estado |
|---|---|---|
| F0 | git + `check_all.sh` + baseline | ✅ |
| F1 | Segurança e contrato do runtime | ✅ |
| F2 | Fonte única de verdade + catálogo | ✅ |
| F3 | Acessibilidade e resiliência | ✅ |
| F4 | Limpeza, licença, legado | ✅ |
| F5 | CI, mirror web-safe, metadados, release | ✅ |
| F5+ | Rodada 2: eval runner, RELEASE.md, versão honesta | ✅ |

**22 defeitos do plano → 22 corrigidos.** Zero pendências conhecidas.

> **Rodada 2 (auditoria de fechamento).** Reauditei os 22 itens um a um contra
> o código, em vez de confiar na suíte. Encontrei **três lacunas reais** que a
> primeira rodada não fechou, todas corrigidas nesta rodada: P2-4 (eval sem
> runner), P2-5 (sem política de release) e uma inconsistência adicional que
> nenhum check pegava — `evals/manager-cases.json` declarava `pack_version
> 0.1.0` havia dois releases. Ver §8.

---

## 2. Prova: a falha de segurança original

Antes (reproduzido na auditoria):
```
ln -sf /etc/passwd agent-pack/knowledge/leak.md
rm agent-pack/index/knowledge-index.json
python3 bin/atlas.py read knowledge/leak.md
→ root:x:0:0:root:/root:/bin/bash ...
```

Depois:
```
$ python3 bin/atlas.py read knowledge/leak.md
error: no pack entry matches 'knowledge/leak.md'.

$ # índice apontando para fora, via MCP:
Not found: 'evil (entry path is outside the pack or is a symlink)'
```
Bloqueado nos 4 caminhos: com índice, sem índice (scan), índice adulterado, e MCP.
Coberto por `scripts/test_runtime.py` (`TestSymlinkEscape`, 5 testes).

---

## 3. O que cada fase entregou

### F0 — Rede de proteção
- Repositório git com baseline `c361db5` (estado exato recebido).
- `scripts/check_all.sh`: 7 etapas, falha rápido, código de saída correto.

### F1 — Correções de runtime
| Correção | Arquivo |
|---|---|
| `safe_pack_file()` rejeita symlinks e escapes; aplicado ao caminho do índice **e** ao candidato | `atlas.py` |
| `scan_pack()` ignora `node_modules`, `.git`, caches | `atlas.py` |
| `--json` aceito em `skills find` e `skills list` | `atlas.py` |
| `mcp-config` portátil (relativo + `cwd`) com `--absolute` opt-in | `atlas.py` |
| `atlas-mcp.py` aceita `--pack=DIR` e `--pack DIR` | `atlas-mcp.py` |
| Guard de divisão por zero no progress bar | `index.html` |
| 18 testes de regressão | `test_runtime.py` |

### F2 — Fonte única de verdade
- `agent-pack/version.json` → `atlas.py`, gerador de índice e docs leem dele.
- Catálogo expandido de 6 → **10 entradas**, agora com `kind`, `license`, `risk`, `checklist`, `gate`. Os 4 protocolos ATLAS entraram como `kind: "protocol"` (nada a instalar).
- `scripts/sync_site_catalog.py` gera **dois** blocos a partir do pack: o `CATALOG_ITEMS` e os cards estáticos. `--check` falha em divergência (usado no CI).
- `REQUIRED` idêntico no validador e no `atlas.py verify` (20 arquivos).
- Frontmatter dos **dois** `SKILL.md` validado (antes só `atlas-consult`).
- `errors: list[str]` sem `from __future__` corrigido — sintaxe 3.8 verificada nos 10 arquivos Python.

### F3 — Acessibilidade e resiliência
| Item | Antes | Depois |
|---|---|---|
| Landmark principal | ausente | `<main id="main-content">` |
| Skip link | ausente | presente, visível no foco |
| Input de busca | só `placeholder` | `<label class="visually-hidden">` + `type="search"` |
| Canvas decorativo | anunciado como região vazia | `aria-hidden="true"` |
| Hierarquia de headings | `h2 → h4` | `h2 → h3` (0 saltos) |
| Tabela de créditos | sem caption | com `<caption>` |
| Foco de teclado | só `:focus` genérico | `:focus-visible` em todo interativo |
| `--text-muted` | reprovava AA em 3 fundos | `#9a9081` — passa em todos (≥4.78:1) |
| Nav ≤980px | `display:none` sem substituto | botão com `aria-expanded`, fecha no Esc |
| IntersectionObserver | conteúdo oculto para sempre sem IO | feature check + fallback visível |
| Catálogo sem JS | seção vazia | 10 cards estáticos + `<details>` |
| Toast | "Copied to clipboard" sem função | removido (CSS + elemento + função) |

### F4 — Limpeza
- Duas paletas `:root` → uma; a primeira mantém só tipografia/largura.
- 3 tokens mortos removidos; 3 regras CSS mortas removidas.
- `LICENSE` na raiz (CC BY 4.0 + ressalva de terceiros + nota sobre `NOT VERIFIED`).
- `app.js`, `data.js`, `styles.css`, `biblioteca/` → `legacy/` com README explicando por que estão ali.

### F5 — Operação
- `.github/workflows/checks.yml`: matriz **Python 3.8 e 3.12**, valida a gramática 3.8, rebuilda e falha se artefatos gerados não estiverem commitados.
- `scripts/sync_skill_mirror.py`: espelha `.agents/skills/` em `agent-pack/skills/` porque hosts estáticos ignoram dotdirs. Espelho excluído do índice (sem entradas duplicadas).
- `DEPLOY.md`: caminhos a publicar, origem canônica, risco de dotfiles, config Firebase, o que ainda não foi verificado.
- Metadados `theme-color`, favicon SVG inline, `og:*` básico. **Canonical e `og:image` deliberadamente ausentes** — um `example.invalid` publicado seria pior que nenhuma tag.

---

## 4. Verificação executada (de fato)

```
$ bash scripts/check_all.sh
1/8 validate_agent_pack.py ........ OK   (20 arquivos obrigatórios)
2/8 atlas.py verify ............... OK   (27 checks)
3/8 índice atualizado ............. OK   (33 entries, 10 skills, 29 sources)
4/8 zip == pasta .................. OK   (43 arquivos, root-ready)
5/8 test_runtime.py ............... OK   (21 testes)
6/8 check_site.py ................. OK   (14 checks)
7/8 skill mirror .................. OK
8/8 eval fixture .................. OK
All checks passed
```

Verificações adicionais feitas fora da suíte:

| Verificação | Resultado |
|---|---|
| Todos os `href` locais servidos por HTTP real | 24/24 → 200 |
| `agent-pack.zip`, mirror `.md`, `catalog/skills.json`, `version.json` | 200 |
| Zip extraído em `/tmp` roda sozinho | `verify` PASS, `version` 0.4.0, busca funciona |
| Fallback sem índice no zip extraído | busca funciona (scan) |
| `node --check` no JS inline após cada edição | OK |
| Gramática Python 3.8 em 10 arquivos | OK |
| Riscos reais de anotação 3.8 (`list[str]` sem futures) | nenhum |
| Links externos (HEAD) | 11/11 → 200 |

---

## 5. O que continua NÃO verificado

Repetindo o que o `AGENTS.md` exige não maquiar:

- ~~**Nenhum navegador real.**~~ **Resolvido na rodada 3.** Instalei WebKitGTK e
  `scripts/test_browser.py` renderiza a página num motor real: 25 checagens de
  layout, responsividade, foco e caminho sem JavaScript. Ver §9. Continua sem
  prova em Chromium/Firefox — só WebKit foi possível instalar aqui.
- **Nenhum leitor de tela.** As correções de ARIA seguem o padrão esperado e o
  DOM foi verificado num motor real, mas ninguém rodou NVDA/VoiceOver/Orca.
- **Nenhum cliente MCP real.** O servidor foi testado por pipes JSON-RPC, não em Cursor/Claude Desktop/Codex.
- **Nenhum deploy.** `DEPLOY.md` descreve o procedimento; ele nunca foi executado. O risco de dotfiles é inferido da documentação dos hosts.
- **Conteúdo de terceiros não reauditado.** Só verifiquei que as 11 URLs respondem 200, não as licenças atuais dos repositórios.

---

## 6. Decisões que tomei (e que você pode reverter)

| # | Decisão | Escolha | Como reverter |
|---|---|---|---|
| D1 | Catálogo do pack inclui os 4 protocolos ATLAS? | **Sim** (`kind: "protocol"`, sem instalação) | Remover as 4 entradas de `catalog/skills.json` e rodar `sync_site_catalog.py` |
| D2 | `mcp-config` relativo ou absoluto? | **Relativo + `cwd`** por padrão | `--absolute`, ou trocar o default em `atlas.py` |
| D3 | Destino do legado | **`legacy/`** (não deletado) | `git rm -r legacy/` quando quiser |
| D5 | Versão | **0.4.0** (catálogo mudou de formato) | Editar `agent-pack/version.json` + rebuild |
| — | Cards do catálogo | `<details>` estático + renderer JS | Manter só o estático e apagar `renderCatalog` |

---

## 7. Próximo passo sugerido

O único item que exige um ambiente que eu não tenho:

1. ~~Abrir num navegador real~~ — feito em WebKitGTK (§9). Falta confirmar em
   Chromium/Firefox e com `prefers-reduced-motion` forçado.
2. Publicar seguindo `DEPLOY.md` e preencher canonical/`og:image` com a origem real.
3. Rodar `atlas-mcp.py` em um cliente MCP de verdade e registrar o teste (a matriz em `platform-support-demo.md` só sai de DEMO com isso).

---

## 8. Rodada 2 — auditoria de fechamento

Reauditei os 22 itens do plano individualmente contra o código. A suíte estava
verde, mas verde não é o mesmo que completo: três itens de P2 nunca tinham sido
implementados.

### 8.1 P2-4 — eval sem runner

`agent-pack/evals/manager-cases.json` (13 casos) era documentação pura.
Agora `scripts/run_evals.py` implementa o ciclo:

```
--list              imprime os casos e a nota de avaliação
--init FILE         gera template de resultado
--grade FILE        valida completude; falha se faltar veredito ou evidência
--summary FILE      conta vereditos por braço (with/without pack)
```

O script **não chama modelo nenhum**, e isso é deliberado: não há chave de API
no repositório, e um modelo se autoavaliando produziria exatamente o tipo de
alegação que o `AGENTS.md` proíbe. O script é o portão de completude; a
observação é feita por fora.

Provado por execução:
```
$ python3 scripts/run_evals.py --grade /tmp/evals-test.json
30 issue(s): harness.model not filled in; 26 verdicts not recorded
EXIT=1
```
Um registro incompleto não passa — e portanto não pode ser reportado como resultado.

### 8.2 P2-5 — sem política de release

`RELEASE.md` define: onde a versão mora, o que é patch/minor/major neste
projeto (semver sobre o **contrato do pack**, não sobre a aparência do site),
o procedimento de release, e — importante — **o que os checks fazem e não
fazem**. Ele declara explicitamente que a versão dentro de Markdown não é
verificada por nenhum check.

### 8.3 `evals/manager-cases.json` preso em `pack_version: 0.1.0`

Descoberto ao rodar o runner: o fixture anunciava 0.1.0 embora o pack esteja
em 0.4.0. Passou por dois releases porque **nada comparava**. Corrigido para
0.4.0, e o validador agora varre **todo** JSON do pack procurando `pack_version`
e falha em divergência.

Prova que a checagem funciona (teste negativo real):
```
$ # pack_version adulterado para 9.9.9
$ python3 scripts/validate_agent_pack.py
ATLAS pack validation FAILED:
- evals/manager-cases.json pack_version '9.9.9' != version.json '0.4.0'
EXIT=1
```

### 8.4 Versão "honesta" quando `version.json` falta

`atlas.py` fazia fallback para `("0.3.0", "2026-11-28")` — valores inventados.
Se alguém apagasse `version.json`, o CLI relataria uma versão plausível e falsa.
Agora relata `unknown`:

```
$ # version.json corrompido, sem índice
$ python3 bin/atlas.py version
atlas-agent-pack vunknown · knowledge snapshot unknown · local-first, read-only
```

Coberto por `TestVersionHonesty` (3 testes). Total: **21 testes**.

### 8.5 Suíte passou de 7 para 8 etapas

`check_all.sh` agora também carrega o fixture de evals, para que uma quebra no
formato dos casos não passe silenciosamente.

```
1/8 validate_agent_pack.py   OK
2/8 atlas.py verify          OK   (27 checks)
3/8 índice atualizado        OK   (33 entries, 10 skills, 29 sources)
4/8 zip == pasta             OK   (43 arquivos)
5/8 test_runtime.py          OK   (21 testes)
6/8 check_site.py            OK   (14 checks)
7/8 skill mirror             OK
8/8 eval fixture             OK
All checks passed
```

---

## 9. Rodada 3 — renderização real

A rodada anterior dizia "nenhum navegador real". Isso deixou de ser verdade.
Instalei **WebKitGTK 2.52** + `xvfb` via apt e escrevi
`scripts/test_browser.py`, que carrega `index.html` num motor de layout de
verdade e executa sondas JS contra o DOM vivo.

Chromium não foi possível: o pacote `chromium` no Ubuntu 24.04 é só snap e o
CDN do Playwright recusa o download neste ambiente (400/404). WebKit foi a
alternativa que funcionou.

### 25 checagens, todas passando

| Grupo | O que foi provado |
|---|---|
| Desktop 1280×900 | página pinta (main 7982px), JS inicializa, catálogo renderiza 10 cards, nav visível com 7 links, toggle oculto, sem overflow horizontal, nenhuma seção presa em `opacity:0`, canvas com `aria-hidden`, 1 `<h1>`, 0 saltos de heading, `<caption>` presente, token `#9a9081` aplicado |
| Mobile 390×844 | `scrollWidth=390` = viewport (sem overflow), nav colapsada, toggle visível e com `aria-expanded="false"` |
| Menu mobile | clique abre (7 links visíveis, `aria-expanded="true"`), **Esc fecha** |
| Teclado | skip link é o **primeiro** tab stop, input de busca recebe outline visível, toggle tem `aria-label` e `aria-controls="site-nav"` |
| Sem JavaScript | cópia do HTML com `<script>` removido: catálogo **ainda renderiza 10 cards**, com 10 `<details>` e conteúdo legível |

O teste "sem JavaScript" inicialmente **passou por engano**: eu só tinha
desligado o JS no WebView, mas o motor continuava executando o script inline.
Corrigido servindo uma cópia sem a tag `<script>` — que é exatamente o DOM de
quem está sem JS.

### Bug real encontrado pelo teste

O header sticky (`.site-header`) ainda usava `rgba(9, 11, 16, .88)` — a paleta
fria removida na rodada F4. O cabeçalho ficava num tom diferente do resto da
página. Corrigido para `rgba(11, 10, 9, .88)`.

`check_site.py` ganhou uma checagem de desvio de paleta e **replay do bug**
confirma que ela pega:

```
$ # com rgba(9,11,16,.88) reinjetado
  FAIL palette: 1 hard-coded cool-toned colour(s) outside the warm palette: [(9, 11, 16)]
```

### Artefatos visuais

`docs/screenshots/` contém capturas reais do motor:
`desktop-1280.png`, `mobile-390.png`, `catalog-1280.png`.

### Suíte agora tem 9 etapas

```
1/9 validate_agent_pack.py   OK
2/9 atlas.py verify          OK
3/9 índice atualizado        OK
4/9 zip == pasta             OK
5/9 test_runtime.py          OK   (21 testes)
6/9 check_site.py            OK   (15 checks)
7/9 skill mirror             OK
8/9 eval fixture             OK
9/9 test_browser.py          OK   (25 checks)
All checks passed
```

A etapa 9 é opcional: sem WebKitGTK/xvfb ela imprime SKIP e a suíte continua.
No CI, o job 3.12 instala as dependências para que ela rode de verdade.
