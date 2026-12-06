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

**22 defeitos do plano → 22 corrigidos.** Zero pendências conhecidas.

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
1/7 validate_agent_pack.py ........ OK   (20 arquivos obrigatórios)
2/7 atlas.py verify ............... OK   (27 checks)
3/7 índice atualizado ............. OK   (33 entries, 10 skills, 29 sources)
4/7 zip == pasta .................. OK   (43 arquivos, root-ready)
5/7 test_runtime.py ............... OK   (18 testes)
6/7 check_site.py ................. OK   (14 checks)
7/7 skill mirror .................. OK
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

- **Nenhum navegador real.** Não há Chromium/Puppeteer neste ambiente. Layout, nav mobile e motion foram validados por análise estática e sintaxe, não por renderização. Não sei como o menu colapsável se comporta em 360 px de verdade.
- **Nenhum leitor de tela.** As correções de ARIA seguem o padrão esperado, mas ninguém rodou NVDA/VoiceOver/Orca.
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

1. Abrir `index.html` num navegador real e testar: 360 px, teclado, `prefers-reduced-motion`, e desligar JS.
2. Publicar seguindo `DEPLOY.md` e preencher canonical/`og:image` com a origem real.
3. Rodar `atlas-mcp.py` em um cliente MCP de verdade e registrar o teste (a matriz em `platform-support-demo.md` só sai de DEMO com isso).
