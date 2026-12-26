# Eventos Café Bugado

[![CI](https://github.com/Comunidade-Cafe-Bugado/eventos/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Comunidade-Cafe-Bugado/eventos/actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg)](LICENSE)

Agenda da Comunidade Café Bugado para descobrir eventos de tecnologia: meetups, workshops, hackathons e conferências.

**Acesse: [eventos.cafebugado.com.br](https://eventos.cafebugado.com.br)**

![Página inicial do site de eventos da Café Bugado](docs/images/eventos.png)

## Funcionalidades

- Busca e filtros por tag, local e data
- Visualização em grade, compacta e em calendário
- Favoritos salvos no navegador
- Exportação para a agenda e compartilhamento
- Galeria de fotos da comunidade
- Instalação como aplicativo e temas claro e escuro

## Tecnologias

Next.js 16, React 19, MUI, Zustand, Sentry, Vitest, Playwright e Storybook.

Os dados vêm de uma [API pública, somente leitura](https://v3.api.eventoscafebugado.cafebugado.com.br/docs). Este projeto não tem painel administrativo.

## Como rodar

Você precisa do [Node.js](https://nodejs.org/) 22 e do [pnpm](https://pnpm.io/installation) 10 ou superior.

```bash
git clone https://github.com/Comunidade-Cafe-Bugado/eventos.git
cd eventos
pnpm install
pnpm dev
```

Abra http://localhost:3000. As variáveis de ambiente são opcionais e estão descritas no [`.env.example`](.env.example).

## Scripts

| Comando              | O que faz                                 |
| -------------------- | ----------------------------------------- |
| `pnpm dev`           | Inicia o servidor de desenvolvimento      |
| `pnpm build`         | Gera a versão de produção                 |
| `pnpm start`         | Abre localmente a versão gerada           |
| `pnpm lint`          | Verifica o código com o ESLint            |
| `pnpm format`        | Formata o código com o Prettier           |
| `pnpm test:run`      | Roda os testes unitários e de componentes |
| `pnpm test:coverage` | Roda os testes com relatório de cobertura |
| `pnpm test:e2e`      | Roda os testes de ponta a ponta           |
| `pnpm storybook`     | Abre o catálogo de componentes            |

## Documentação

A [wiki](https://github.com/Comunidade-Cafe-Bugado/eventos/wiki) tem o guia do site, a arquitetura, as integrações, o processo de publicação e as limitações conhecidas.

## Contribuição

Para participar, chame um dos [líderes do projeto](https://github.com/Comunidade-Cafe-Bugado/.github/blob/main/CONTRIBUTING.md#líderes). Depois, crie sua branch a partir da `develop` e abra o pull request para ela. O passo a passo está no [guia de contribuição](https://github.com/Comunidade-Cafe-Bugado/.github/blob/main/CONTRIBUTING.md).

Encontrou um problema? Quem é do time pode abrir uma [issue](https://github.com/Comunidade-Cafe-Bugado/eventos/issues). Para falhas de segurança, use o [relato privado](https://github.com/Comunidade-Cafe-Bugado/eventos/security/advisories/new).

## Autores

- Dario Reis ([@darioreisjr](https://github.com/darioreisjr))
- Julia Krisnarane ([@krisnarane](https://github.com/krisnarane))
- Bruna Prado ([@brulprado](https://github.com/brulprado))

Veja também [todas as pessoas que contribuíram](https://github.com/Comunidade-Cafe-Bugado/eventos/graphs/contributors).

## Licença

Distribuído sob a licença [MIT](LICENSE). Feito pela [Comunidade Café Bugado](https://cafebugado.com.br).
