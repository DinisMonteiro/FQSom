# SOM / LAB — verificação visual e funcional

8 de dezembro de 2026 · Windows · Chrome 158.0.8127.108 · Node.js 24.15.0

A pasta fornecida continha os mockups, o enunciado e as cinco skills. Antes de criar a aplicação, o Chrome devolveu `ERR_CONNECTION_REFUSED` em `/` e `/#fundamentals`. Abriram-se os dois SVG diretamente no browser e registou-se o estado inicial nas três resoluções. [Estado inicial em computador](antes/hero-1440.png) · [Estado inicial em telemóvel](antes/fundamentos-390.png)

## Comparação com os SVG

As pranchas colocam o SVG à esquerda e a aplicação à direita. A referência móvel mostra o mockup completo reduzido para comparação, uma vez que o SVG original tem dimensões fixas de 1440 × 900. As capturas individuais da aplicação conservam a resolução indicada. [Comparação em computador](comparacao-desktop.jpg) · [Comparação em telemóvel](comparacao-mobile.jpg)

| Secção | 1440 × 900 | 1024 × 768 | 390 × 844 |
| --- | --- | --- | --- |
| Entrada | [Ver](final/inicio-1440.png) | [Ver](final/inicio-1024.png) | [Ver](final/inicio-390.png) |
| Fundamentos | [Ver](final/fundamentals-1440.png) | [Ver](final/fundamentals-1024.png) | [Ver](final/fundamentals-390.png) |
| Características | [Ver](final/caracteristicas-1440.png) | [Ver](final/caracteristicas-1024.png) | [Ver](final/caracteristicas-390.png) |
| Laboratório | [Ver](final/laboratorio-1440.png) | [Ver](final/laboratorio-1024.png) | [Ver](final/laboratorio-390.png) |
| Espetro | [Ver](final/espetro-1440.png) | [Ver](final/espetro-1024.png) | [Ver](final/espetro-390.png) |
| Revisão | [Ver](final/revisao-1440.png) | [Ver](final/revisao-1024.png) | [Ver](final/revisao-390.png) |
| Página completa | [Ver](final/pagina-1440.png) | [Ver](final/pagina-1024.png) | [Ver](final/pagina-390.png) |

Para comparar a mesma fase da animação nas três larguras, as séries por secção usam a preferência de movimento reduzido. Há também capturas do estado animado e da experiência de timbre. [Entrada animada](final/inicio-animado-1440.png) · [Entrada animada móvel](final/inicio-animado-390.png) · [Timbre em computador](final/timbre-1440.png) · [Timbre em telemóvel](final/timbre-390.png)

## Correções feitas após inspeção

1. **Primeira ronda.** A onda inicial formava um volume baixo, as extremidades terminavam abruptamente e «Frequência» quebrava de linha na faixa móvel. Alteraram-se a projeção das linhas, a altura da figura, a opacidade nas pontas e a navegação móvel. O espaço entre o laboratório e o espetro também diminuiu para aproximar as duas leituras. [Primeira onda](ronda-1/inicio-1440.png) · [Primeira faixa móvel](ronda-1/inicio-390.png) · [Primeiro laboratório](ronda-1/laboratorio-1440.png)
2. **Segunda ronda.** A comparação lado a lado revelou que a curva do osciloscópio continuava pequena em relação ao painel. Aumentaram-se a altura útil do traçado e a amplitude inicial visível. O valor da frequência passou para junto do título do espetro, deixando as três bandas e as fronteiras no enquadramento do laboratório em 1440 × 900. Em 390 × 844, os dois ajustes ocupam a mesma linha e o botão de escuta fica visível. [Laboratório antes desta correção](ronda-2/laboratorio-1440.png) · [Controlos móveis antes da correção](ronda-2/laboratorio-390.png)
3. **Verificação adicional.** Um teste a 320 px detetou 8 px de transbordo no cabeçalho. A redução do espaçamento da marca e dos controlos eliminou-o. Corrigiu-se também a indicação da secção ativa quando o leitor chega ao fim da página.

## Decisões visuais e movimento

O título mantém as duas linhas e o botão ciano do primeiro SVG. A segunda linha usa uma passagem de azul-claro a violeta. A onda tem mais linhas do que o mockup e surge mais acima para caberem a legenda e a pausa. O ponteiro altera a fase suavemente. Os três termos da faixa inferior dão acesso aos respetivos capítulos.

Nos fundamentos, uma partícula assinalada com um anel torna visível a diferença entre a oscilação local e o avanço da perturbação. A pausa e o avanço manual permitem observar as compressões. Nos quatro exemplos de características, as curvas representam pressão relativa ao longo do tempo.

O laboratório mantém a proporção aproximada de 70/30 entre traçado e controlos. A escala temporal de 10 ms e as fronteiras logarítmicas são calculadas. Por isso, a posição dos ciclos e das bandas difere da geometria ilustrativa do SVG. A escuta percorre o traçado em câmara lenta e o modo de timbre acrescenta o espetro de amplitude.

A navegação fixa acompanha o progresso da leitura. Os ciclos de desenho são suspensos quando as figuras saem da área visível ou quando a página fica oculta. O modo de movimento reduzido apresenta uma imagem estática e mantém os controlos de exploração.

Consultaram-se também as referências secundárias. As experiências isoláveis do Chrome Music Lab, as linhas sobrepostas de Unknown Pleasures, a entrada silenciosa de Overworld Audio e a visualização de sinais de David Fryd informaram as interações. Os gráficos apresentados no site são gerados localmente. [Chrome Music Lab](https://musiclab.chromeexperiments.com/) · [Unknown Pleasures](https://pouria.dev/unknown-pleasures) · [Overworld Audio](https://overworldaudio.com/) · [Audio Visualizer](https://www.davidfryd.com/projects/audio-visualizer)

## Testes executados

| Verificação | Resultado observado |
| --- | --- |
| Instalação e compilação | `npm ci`, `npm run typecheck` e `npm run build` concluídos. O Rollup emitiu avisos sobre diretivas `use client` da dependência Motion durante a produção do bundle. |
| Node e distribuição | Desenvolvimento com Vite na porta 3000. No servidor estático, `/api/health` devolveu HTTP 200 e `{"status":"ok"}`. O HTML carregou, os pedidos HEAD ao JS, CSS e ícone devolveram 200, um recurso inexistente devolveu 404 e um POST devolveu 405. |
| Navegação e acessibilidade | Entrada direta em `/#fundamentals`, âncoras, primeiro foco de teclado, foco visível, menu móvel, Escape e sliders verificados. Sem transbordo horizontal a 320, 390, 1024 e 1440 px. As auditorias axe-core em computador e telemóvel devolveram zero violações nas regras WCAG A/AA selecionadas. |
| Movimento | Compararam-se os píxeis do Canvas em instantes sucessivos, em movimento, em pausa e depois de retomar. O avanço manual alterou a posição das partículas. Com movimento reduzido, os píxeis permaneceram estáveis. |
| Áudio e timbre | Zero contextos de áudio no arranque. Testados o clique explícito, a fundamental de 440 Hz nas três formas, as proporções dos harmónicos, as extremidades de 100 e 2000 Hz, o ganho máximo de 0,026, a amplitude zero, o fim automático, a paragem manual, o mute e o evento `pagehide`. |
| Espetro | Exemplos de elefante, voz, morcego e ecografia. Testaram-se valores abaixo, sobre e acima dos limiares de 20 Hz e 20 kHz. O cursor respondeu ao teclado. Explorar as bandas deixou inalterado o número de notas reproduzidas. |
| Revisão | As cinco perguntas apresentaram feedback. Um percurso com quatro respostas certas e uma errada resultou em 4/5. O reinício repôs as opções. Glossário e seis ligações científicas abriram na interface. |
| Consola | Zero erros de consola ou exceções da página no percurso automatizado. O teste pode repetir-se com `npm run test:browser`. |

**Limites da validação.** As dimensões móveis foram emuladas no Chrome. O áudio foi verificado nos nós da Web Audio API. O ensaio não mede o nível de pressão sonora do equipamento. O executável Docker estava indisponível neste ambiente Windows, pelo que a construção da imagem e o arranque com Compose ficaram por verificar.
