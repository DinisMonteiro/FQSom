# SOM / LAB — Laboratório de ondas

Experiência escolar de acústica em português de Portugal. Um percurso de sete cenas acompanha uma vibração desde o altifalante até ao ouvido. No laboratório podes experimentar quatro formas de onda e ouvir as mudanças de frequência e volume enquanto arrastas os controlos. O quiz final tem cinco perguntas com feedback.

## Abrir no Windows

Instala o Node.js 22.12 ou posterior, com npm. Faz duplo clique em [Servidor.bat](Servidor.bat) e aguarda a mensagem `Server Ligado`. No primeiro arranque, o script instala as dependências e compila o site, se necessário. Um segundo duplo clique desliga o servidor e apresenta `Server desligado`. [Abrir o site local](http://127.0.0.1:3000/)

## Desenvolver

Na raiz do projeto, executa estes comandos. O Vite atualiza a página à medida que editas o código.

```sh
npm ci
npm run dev
```

O Node serve a página e a API na porta 3000. Podes definir outra porta com a variável `PORT`. [Abrir o laboratório](http://127.0.0.1:3000/#laboratorio)

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| [src/](src/) | Entrada React, navegação, estilos e elementos partilhados da interface |
| [src/chapters/](src/chapters/) | Cenas do percurso, altifalante 3D, espetro sonoro e quiz |
| [src/lab/](src/lab/) | Controlos de frequência e volume, osciloscópio e síntese Web Audio |
| [public/](public/) | Ficheiros estáticos servidos pelo site |
| [scripts/](scripts/) | Controlo do servidor no Windows e testes de browser |
| [api/](api/) | Endpoint de saúde para a Vercel |
| [referencias/](referencias/) | Mockups SVG e referências de design |
| [docs/validacao/](docs/validacao/RELATORIO.md) | Relatório de testes, comparações visuais e capturas de computador e telemóvel |

## Compilar e testar

Com as dependências instaladas, compila a aplicação e inicia o servidor de produção.

```sh
npm run build
npm start
```

A compilação verifica os tipos TypeScript e escreve o site em `dist/`. O servidor [server.mjs](server.mjs) entrega esses ficheiros e responde com `{"status":"ok"}` em [GET /api/health](http://127.0.0.1:3000/api/health).

Com o servidor de produção ligado, executa os testes num segundo terminal.

```sh
npm run test:browser
```

Os testes usam Playwright, Chrome e axe-core. Verificam a navegação, a animação, o áudio contínuo, o quiz e a acessibilidade. Para testar outra instância, define `BASE_URL`. Para indicar outro executável de Chromium, define `CHROME_PATH`.

## Docker e Vercel

```sh
docker compose up --build
```

O Compose publica a porta 3000 e verifica a saúde do servidor. O [Dockerfile](Dockerfile) compila a aplicação numa primeira etapa e executa o servidor com o utilizador `node` na imagem final. Na Vercel, [vercel.json](vercel.json) seleciona o Vite e a pasta `dist/`.
