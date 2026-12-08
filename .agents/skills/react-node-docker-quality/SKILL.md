---
name: react-node-docker-quality
description: "Implementar e verificar arquitetura React TypeScript Vite, servidor Node.js e Docker preservando o projeto existente."
---

# react-node-docker-quality

Inspeciona package.json, lockfile, scripts e estrutura antes de editar. Preserva funcionalidades e contratos existentes; não sobrescreve configuração funcional sem necessidade. Usa componentes tipados, estado local e dependências justificadas. Servidor Node serve dist e /api/health, porta 3000 e bind 0.0.0.0 no container. Docker multi-stage, npm ci, runtime não-root e .dockerignore. Testa build, typecheck, testes existentes, health e acesso direto a âncoras; testa compose se disponível. Verifica foco visível, teclado, contraste AA, rótulos e reduced motion. Reporta comandos e resultados reais e limitações. Não adiciona serviços externos ou scripts de instalação de skills.
