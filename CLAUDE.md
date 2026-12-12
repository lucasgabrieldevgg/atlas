# ATLAS — contexto

Knowledge pack / CLI de orientação para agentes + landing gerada. As regras
completas do repo estão em `AGENTS.md` — leia antes de mexer; este arquivo só
resume e adiciona as regras de design da landing.

- `agent-pack/` é a fonte normativa do pacote distribuível; o site resume e
  linka para ele. Não altere `agent-pack/` nem o site gerado sem seguir o
  `AGENTS.md` (rebuild + checks).
- `index.html` é gerado por `scripts/build_site.py` — nunca edite à mão.
- Licença: material original sob CC BY 4.0 (`LICENSE`); escopo e avisos de
  terceiros/`NOT VERIFIED` em `NOTICE.md`.

# Regras de design
- Nada de gradiente roxo/azul genérico; use cores sólidas com contraste de verdade.
- Nada de fonte padrão sem graça; escolha uma fonte com personalidade pros títulos.
- Nada de hero centralizado com título genérico; layout assimétrico, texto à esquerda.
- Nada de emoji como ícone; use formas, linhas ou SVG simples.
- Nada de cards todos iguais em fileira; varie tamanhos e espaçamentos.
