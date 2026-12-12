# ATLAS

<p><img src="assets/logo.svg" alt="Logo do ATLAS" width="72" height="72"></p>

[English](README.md)

Uma camada local de orientação para agentes de IA: um pacote de conhecimento
portátil mais um site estático que o explica.

O ATLAS **não** é um chatbot, não é um modelo e não é um serviço. É um
conjunto de arquivos Markdown, uma CLI Python somente-leitura e um servidor
MCP local opcional que ajudam um agente a decidir o que consultar, em quem
confiar e como verificar o próprio trabalho. O agente que você já usa
continua no controle.

**Veja:** https://atlas-chi-azure.vercel.app (ou abra `index.html` direto).
**Como funciona:** [HOW-IT-WORKS.md](HOW-IT-WORKS.md) — o mecanismo e seus
pontos fracos.
**Baixe o pacote:** [`agent-pack.zip`](agent-pack.zip) — sem conta, sem rede,
sem build.

## Usando o pacote

```bash
python3 agent-pack/bin/atlas.py list
python3 agent-pack/bin/atlas.py search "skill discovery"
python3 agent-pack/bin/atlas.py read protocols/security-and-consent
python3 agent-pack/bin/atlas.py verify          # checagem estrutural
python3 agent-pack/bin/atlas.py mcp-config      # config MCP pronta para colar
```

Todo comando aceita `--json`. Python 3.8+, só biblioteca padrão,
somente-leitura. Nunca instala nada, nunca executa código de terceiros,
nunca escreve no seu workspace e nunca envia dados para lugar nenhum.

## Suporte de plataforma é DEMO

Agentes locais de desktop/CLI conseguem iniciar o servidor stdio. Agentes
web rodando na nuvem de um provedor **não** alcançam seu PC via stdio.
Toda entrada de plataforma continua rotulada `DEMO` até existir um teste
reproduzível registrado — ver
[`agent-pack/knowledge/agent-systems/platform-support-demo.md`](agent-pack/knowledge/agent-systems/platform-support-demo.md).

## Verificando

```bash
python3 scripts/build_agent_pack.py   # regenera índice + zip
bash scripts/check_all.sh             # deve terminar com "All checks passed"
```

## Política de afirmações

Este repositório não afirma que o ATLAS elimina alucinações, garante
segurança ou melhora a precisão em qualquer porcentagem. Nenhuma avaliação
que sustente isso existe aqui.

## Licenças

O material original do ATLAS é CC BY 4.0. Skills e padrões de terceiros
continuam sob suas próprias licenças — ver [`LICENSE`](LICENSE) e
[`NOTICE.md`](NOTICE.md). Entradas marcadas **NOT VERIFIED** não têm licença
confirmada; não as redistribua.

## Status

Pacote `0.4.0`, snapshot de conhecimento `2026-12-05`. Experimental.
