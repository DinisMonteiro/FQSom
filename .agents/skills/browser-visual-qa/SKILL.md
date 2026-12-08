---
name: browser-visual-qa
description: "Validar redesign no browser com screenshots, comparação com referências, Playwright e testes de interação."
---

# browser-visual-qa

Usa browser disponível ou Playwright instalado; verifica dependências antes de executar. Abre localhost:3000 e /#fundamentals. Captura antes/depois a 1440x900, 1024x768 e 390x844, com viewport e estado de animação comparáveis. Inspeciona visualmente as imagens, incluindo hero, fundamentos, características, espetro e laboratório. Avalia composição, tipografia, fidelidade, densidade, contraste e alinhamento; identifica evidência concreta de cada falha. Corrige as falhas e recaptura pelo menos duas rondas se necessário; não inventes testes. Testa navegação por âncoras, sliders, quiz, teclado, reduced motion, overflow horizontal, erros de consola, áudio apenas por clique e stop. Guarda screenshots e relatório curto de diferenças resolvidas e pendentes. Se browser indisponível, declara bloqueio e não marques QA visual como concluído. Referências de ferramentas: https://github.com/openai/skills/tree/main/skills/.curated/playwright e https://playwright.dev/
