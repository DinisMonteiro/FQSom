---
name: react-motion-experience
description: "Implementar animações React, Motion, GSAP, SVG, Canvas ou Three.js para experiências educativas e scrollytelling."
---

# react-motion-experience

Escolhe uma biblioteca principal de movimento; usa GSAP apenas se a sincronização complexa justificar. Cria storyboard por secção: estado inicial, gatilho, movimento, estado final e finalidade pedagógica. Prioriza transform e opacity; evita animar layout a cada frame. Limita DPR e partículas, suspende loops fora do viewport e limpa listeners, RAF e recursos WebGL no unmount. Não sequestrar scroll. Cria alternativa estática para prefers-reduced-motion e fallback sem WebGL. Demonstra compressão e rarefação no ar por deslocamento longitudinal de partículas, não por uma senoide transversal enganadora. Usa a senoide como gráfico de pressão/deslocamento com eixos identificados. Mantém controlos acessíveis e resposta imediata. Testa no browser em desktop e mobile.
