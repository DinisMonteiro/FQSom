# SOM / LAB — Validação visual e funcional

O primeiro ecrã abre com um altifalante modelado, um campo de partículas procedurais e o título «Ver. Ouvir. Compreender.». A câmara aproxima-se durante o scroll. A mesma geometria transforma-se em ar comprimido e rarefeito. Na terceira cena, um marcador acompanha uma partícula que oscila enquanto a onda se propaga. [Comparação direta com a referência Lusion Labs](comparacao-lusion.jpg)

## Comparação visual

Na comparação, a referência aparece à esquerda e o site à direita. A abertura adota a composição centrada e a paleta quase preta pedidas na revisão cinematográfica. O cone do altifalante fica visível para identificar a fonte da vibração. As cristas são mais definidas e a ação principal tem maior contraste para facilitar a leitura. A imagem de referência serve apenas para esta comparação.

Os dois SVG locais foram abertos e renderizados. O laboratório conserva o traço à esquerda e os controlos à direita em ecrãs largos. Em telemóvel, os controlos seguem o gráfico. O espetro logarítmico tem uma cena própria e o laboratório mostra os harmónicos do som que o aluno escolheu. [Comparação com os SVG originais](comparacao-svg.jpg)

| Estado | Observação e correção |
| --- | --- |
| Antes do redesign | A abertura anterior usava a composição azul com texto lateral. Foram guardadas seis secções em três resoluções. |
| Primeira captura | O altifalante aparecia isolado. O Chrome identificou um conflito de nomes no shader. A correção tornou visível o campo de partículas. |
| Segunda captura | As cristas tinham pouca luz e eram difíceis de distinguir. Ajustaram-se a densidade, o ângulo da câmara, a dimensão dos pontos e a iluminação. |
| Terceira captura | A câmara e o marcador mudavam de posição, mas o campo ainda conservava os anéis. Corrigiu-se a atualização dos parâmetros do material ativo no GPU. |
| Resultado | A densidade do ar varia ao longo do eixo de propagação. O escurecimento sob a explicação acompanha o scroll, e o campo fica recortado no fim da terceira cena. |

## Capturas finais

Foram guardados dez momentos por resolução, incluindo as sete cenas, dois pontos intermédios da transição e o estado de timbre da secção fixa. As imagens comparativas usam a pausa para fixar a fase das partículas. O movimento e a retoma do percurso foram também exercitados no browser. [Percurso em computador](percurso.jpg) · [Percurso em telemóvel](telemovel.jpg)

As capturas individuais a 1440 × 900, 1024 × 768 e 390 × 844, bem como os estados anteriores e as rondas intermédias, estão disponíveis no histórico do projeto. [Consultar o relatório original com as capturas em resolução completa](https://github.com/DinisMonteiro/FQSom/blob/a44712c6e57d060a7679851945be5687844b202a/output/playwright/cinematografico/RELATORIO.md)

## Testes executados

- A compilação de produção incluiu a verificação de TypeScript. O servidor Node respondeu em desenvolvimento e produção. O HTML inicial apresentou o título e a ligação para explorar o percurso com JavaScript desativado.
- No Windows, duas execuções consecutivas de `Servidor.bat` produziram `Server desligado` e `Server Ligado`. O endpoint de saúde respondeu depois do arranque.
- O Playwright confirmou alterações nos píxeis da cena WebGL durante a animação, estabilidade da imagem em pausa, câmara associada ao scroll, avanço manual e quatro traços distintos nas características. O diagrama SVG respondeu ao avanço manual com WebGL indisponível.
- O laboratório só criou o contexto de áudio após «Iniciar». Um `AnalyserNode` mediu o sinal a 440 Hz, a frequência durante um arrastamento com o botão do rato premido e a alteração de amplitude após subir o volume. O mesmo oscilador permaneceu ativo ao mudar de timbre, silenciar, reativar e navegar para a conclusão. A paragem global levou o sinal a zero. Uma nova escuta reutilizou o contexto.
- Foram verificados os coeficientes dos quatro timbres, os limites de frequência, as fronteiras de 20 Hz e 20 kHz, os exemplos do espetro, as cinco perguntas com feedback, a pontuação, a repetição do quiz, o glossário e as seis ligações às fontes.
- A navegação por teclado, o fecho do índice com Escape, o movimento reduzido e a ausência de deslocamento horizontal passaram entre 320 e 1440 px. O axe-core terminou sem violações nas duas auditorias executadas, em computador e em telemóvel. A consola das páginas monitorizadas terminou sem erros.

## Alcance

Os testes usaram Chrome em Windows, incluindo emulação de dimensões móveis. A medição do áudio foi feita no grafo Web Audio do navegador. O desempenho num telemóvel físico e a saída acústica de colunas reais ficam por medir. A componente 3D é carregada em separado e o build emite um aviso de dimensão para os módulos JavaScript maiores. O executável Docker estava indisponível. A configuração Vite da Vercel e a função de saúde estão no projeto, com o handler verificado localmente. A publicação na plataforma fica por validar.
