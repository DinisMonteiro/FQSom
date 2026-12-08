# Prompt para Codex — redesign integral

Atua como designer UI/UX, engenheiro full-stack e comunicador científico. Implementa neste repositório um website educativo chamado **SOM / Laboratório de ondas**, em português de Portugal. É um trabalho escolar, não uma loja nem um dashboard empresarial. Analisa a pasta referencias/ antes de implementar. Utiliza as skills locais em `.agents/skills/` e as ferramentas já disponíveis. Não instales outras skills sem autorização.

## Prioridade máxima: fidelidade visual e redesign
O resultado anterior em http://localhost:3000/#fundamentals não corresponde às referências. Se existir código, trabalha sobre ele; se estiver vazio, cria a aplicação. Não te limites a mudar cores ou adicionar efeitos. Abre os SVG originais e captura o estado atual antes de editar. Usa os SVG como contrato visual: reproduz a composição, hierarquia, escala e linguagem gráfica, adaptando apenas o necessário à responsividade e acessibilidade. Documenta desvios intencionais. Reconstrói o hero e #fundamentals; usa narrativa editorial com demonstração animada de compressões e rarefações. Evita dashboard genérico, cards repetidos e decoração sem função. As referências externas são inspiração secundária.

Aplica as skills visual-reference-design, react-motion-experience, acoustics-learning-lab, react-node-docker-quality e browser-visual-qa. Valida as capturas renderizadas lado a lado com as referências, a 1440x900 e 390x844, incluindo todas as secções. Faz pelo menos duas rondas de correções visuais quando houver desvios. Não aceites apenas um build verde como conclusão. Entrega screenshots e relatório de testes e diferenças remanescentes. Se não houver browser, declara a limitação. Não inventes evidências.

## Objetivo e conteúdo obrigatório
- Explica o que é o som: vibração de uma fonte, onda mecânica, propagação num meio material; no ar é longitudinal, com compressões e rarefações; não se propaga no vácuo. Exemplo: corda de guitarra, voz, coluna.
- Características: altura (frequência em Hz, grave/agudo), intensidade (energia por área e tempo; nível sonoro em dB, amplitude relacionada com intensidade), timbre (forma de onda e composição harmónica, distingue instrumentos), duração (tempo). Distingue grandezas físicas e perceção. Explica período T=1/f, comprimento de onda e v=fλ com um exemplo simples; no ar a 20 °C, cerca de 343 m/s.
- Dá exemplos quotidianos em cada secção: contrabaixo e apito; sussurro e conversa; piano e guitarra na mesma nota; toque curto e prolongado.
- Espetro sonoro: apresenta uma escala logarítmica de frequências com infrassons (<20 Hz), sons audíveis (aproximadamente 20 Hz–20 kHz em humanos jovens saudáveis), ultrassons (>20 kHz). Explica variação com idade e pessoa. Exemplos: comunicação de elefantes com componentes infrassónicas, fala humana, ecolocalização de morcegos e ecografia. Não confundir espetro de frequências com espetro eletromagnético.
- Mostra também um gráfico de espetro de um som (amplitude vs frequência, fundamental e harmónicos), distinto da classificação das bandas e do espectrograma (frequência vs tempo, cor = intensidade).
- Explica sons audíveis e inaudíveis explicitamente; não afirmar que inaudível significa inexistente. Adiciona resumo, glossário e quiz de 5 perguntas com feedback explicativo.
- Inclui fontes científicas verificadas com URLs reais e sem inventar bibliografia.

## Interface e animações
Usa os mockups SVG originais e referências externas na pasta referencias. Cria uma identidade visual própria: fundo #080C19, superfícies #11192C, ciano #65E6FF, violeta #A78BFA, texto #F2F5FF; tipografia forte, espaço em branco, navegação discreta. Hero com onda 3D ou SVG animada, título “O som que não vemos.” e CTA “Explorar o som”. Uma narrativa por scroll, não um conjunto repetitivo de cartões. Secções numeradas, navegação sticky com progresso, transições suaves, gráficos com legendas legíveis. Layout responsivo, teclado, foco visível, contraste WCAG AA e prefers-reduced-motion. Evita scroll hijacking, animações excessivas e efeitos que dificultem leitura.

## Experiências reais
1. Onda interativa com frequência e amplitude ajustáveis, valores e unidades visíveis; explica se a escala temporal for ilustrativa.
2. Laboratório de timbre: seno, triangular e quadrada com fundamental igual, mostra harmónicos e permite ouvir opcionalmente.
3. Espetro logarítmico interativo com cursor e exemplos nas bandas; abaixo de 20 Hz e acima de 20 kHz apenas simulação visual, sem reprodução.
4. Áudio via Web Audio API, só após clique explícito, volume inicial muito baixo, ganho limitado, envelope suave, botão parar e mute, sem autoplay; limitar frequência reproduzida a 100–2000 Hz e duração curta. Parar ao sair da página. Não prometer níveis de dB SPL sem calibração. Não pedir microfone.

## Arquitetura
React + TypeScript + Vite; Motion para transições; SVG/Canvas para gráficos; React Three Fiber opcional se acrescentar valor e tiver fallback. Usa dependências justificadas. Cria um servidor Node.js com /api/health e serve o build React pelo mesmo servidor em produção. Configura Vite para build em dist; cria Dockerfile multi-stage (npm ci, npm run build, copiar dist para runtime Node não-root), compose.yaml, package.json, lockfile e .dockerignore. Expõe porta 3000; bind 0.0.0.0 no container. Em desenvolvimento usa Vite e proxy para API se necessário. Sem base de dados, autenticação ou serviços externos desnecessários. Mantém execução local simples.

## Entrega e verificação
Implementa efetivamente os ficheiros; não devolvas apenas um plano. Testa build, TypeScript, servidor e funcionalidades; verifica layout mobile e desktop, navegação por teclado, áudio sem autoplay, reduced motion e bandas de frequência. Testa Docker se disponível; declara o que não conseguires testar. README com npm ci, npm run dev e docker compose up --build. Sem placeholders no site final. Não copies interfaces ou imagens de terceiros; cria gráficos próprios. No fim resume ficheiros alterados, testes executados e limitações.
