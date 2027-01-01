# SPRINT-MELHORIAS.md — Melhorias do frontend (auditoria de 2026-10-01)

> Documento de planejamento. Nenhum código foi alterado.
>
> Não substitui o `SPRINT.md` (sprint de cache/ISR, em andamento na branch
> `fix/vercel-cache-isr`) e não repete o que já está lá. As melhorias da API estão no
> `SPRINT.md` do repositório `backendeventos-public-api` (seção "Sprint 8"); quando uma tarefa
> daqui depende de uma de lá, o código dela aparece entre parênteses (ex.: B4).

## Contexto

Revisão completa do app (páginas, services, hooks, CI, config) e de como ele consome a API
pública. A migração para Next + MUI e a sprint de ISR resolveram o custo na Vercel; o que
sobra é corrigir 2 bugs visíveis ao usuário, recuperar SEO, e fechar lacunas de qualidade.

Prioridades: **P0** bug (comportamento errado hoje) · **P1** alto impacto · **P2** robustez e
qualidade · **P3** baixo impacto.

| #   | Tarefa                                                      | Prioridade | Esforço |
| --- | ----------------------------------------------------------- | ---------- | ------- |
| F1  | Eventos do dia somem de `/eventos` a partir das 21h         | P0         | Baixo   |
| F2  | Formulário de contato simula envio e descarta a mensagem    | P0         | Baixo   |
| F3  | `/eventos` faz até 20 chamadas sequenciais à API            | P1         | Baixo   |
| F4  | Sitemap sem nenhuma página de evento                        | P1         | Baixo   |
| F5  | Dados estruturados (JSON-LD `Event`) na página de detalhe   | P1         | Baixo   |
| F6  | Imagens sem otimização nem dimensões                        | P1         | Médio   |
| F7  | Cliente HTTP: 404 vai pro Sentry, timeout não cancela       | P1         | Baixo   |
| F8  | Favoritos guardam o evento inteiro no `localStorage`        | P2         | Médio   |
| F9  | CSP com URL da API fixa; header obsoleto exigido pelo CI    | P2         | Baixo   |
| F10 | `RichText` sem testes de segurança                          | P2         | Baixo   |
| F11 | Sentry sem source maps                                      | P2         | Baixo   |
| F12 | CI: E2E não roda, auditoria nunca falha, actions antigas    | P2         | Baixo   |
| F13 | Tipos e mocks validados contra o OpenAPI da API             | P2         | Médio   |
| F14 | Cobertura de testes baixa                                   | P2         | Médio   |
| F15 | Filtro de data com semântica confusa                        | P3         | Baixo   |
| F16 | Acessibilidade, service worker e comentários desatualizados | P3         | Baixo   |

---

## P0 — Bugs

### F1 — Eventos do dia somem de `/eventos` a partir das 21h

- **Onde:** `getToday()` / `isEventPast()` em `src/utils/eventDate.js:78-91`, usados no
  servidor em `src/app/eventos/page.jsx:72` e `src/app/eventos/[slug]/page.jsx:143`.
- **Problema:** `getToday()` usa o fuso da máquina. Na Vercel é UTC, então "hoje" vira o dia
  seguinte às 21h de Brasília. A partir desse horário, `page.jsx` remove da lista os eventos
  do dia corrente antes de mandar para o client, e a página de detalhe mostra o selo
  "Encerrado" 3 horas antes. Como a rota é ISR, o HTML errado fica em cache. O filtro do
  client não corrige: ele só consegue remover, não recuperar o que o servidor já tirou.
- **O `SPRINT.md` atual** registra só o atraso de 5 min do selo (T4), não a troca de dia.
- **Proposta:** `getToday()` calcula a data em `America/Sao_Paulo` via `Intl.DateTimeFormat`,
  igual no servidor e no client; testes com `vi.setSystemTime` em 23h30 BRT.
- **Par no backend:** B3 (mesmo bug nas recomendações).
- **Critério de conclusão:** com o relógio em 22h BRT, um evento de hoje aparece em `/eventos`
  e a página dele não mostra "Encerrado".

### F2 — Formulário de contato simula envio e descarta a mensagem

- **Onde:** `src/app/contato/ContactForm.jsx:49-58`.
- **Problema:** o `handleSubmit` valida, limpa os campos e mostra sucesso, mas não envia nada
  a lugar nenhum. Quem escreve acha que falou com a comunidade.
- **Proposta (decisão do time):** ou ligar a um serviço de envio (a API pública é
  somente-leitura, então seria um serviço de formulário externo ou o `backendeventos`), ou
  trocar o formulário por canais reais (link `mailto:`, Discord, redes). A segunda opção
  resolve hoje.
- **Critério de conclusão:** nenhuma tela informa sucesso sem a mensagem ter sido entregue.

---

## P1 — Performance e SEO

### F3 — `/eventos` faz até 20 chamadas sequenciais à API

- **Onde:** `fetchAllPublishedEvents()` em `src/app/eventos/page.jsx:22-37`.
- **Problema:** a cada revalidação a página busca os eventos em lotes de 100, um depois do
  outro, incluindo os passados, que são descartados em seguida.
- **Proposta:** consumir `GET /events/upcoming` (B4), 1 chamada só, já filtrada e ordenada no
  banco. O filtro de passados do client continua, para cobrir a janela entre revalidações.
- **Depende de:** B4 no backend.

### F4 — Sitemap sem nenhuma página de evento

- **Onde:** `src/app/sitemap.js`.
- **Problema:** o sitemap lista 5 rotas estáticas. O comentário diz que as entradas por evento
  voltam "quando a nova API for plugada" — ela já está. Além disso, `lastModified: new Date()`
  informa aos buscadores que tudo mudou a cada geração.
- **Proposta:** incluir `/eventos/<slug>` de cada evento publicado, com `lastModified` vindo
  de `updated_at`; declarar `revalidate` no arquivo. Fonte ideal: `GET /events/sitemap` (B6);
  enquanto não existir, dá para usar `getPublishedEvents`.

### F5 — Dados estruturados (JSON-LD `Event`) na página de detalhe

- **Onde:** `src/app/eventos/[slug]/page.jsx`.
- **Problema:** a página tem Open Graph e Twitter Card, mas nenhum JSON-LD. Sem o tipo
  `Event` do schema.org, o Google não exibe o evento como resultado rico (data, local).
- **Proposta:** `<script type="application/ld+json">` com `name`, `startDate` (ISO com
  `-03:00`, a partir de `data_evento` + `horario`), `eventAttendanceMode` (de `modalidade`),
  `location`, `image`, `url` e `eventStatus`.

### F6 — Imagens sem otimização nem dimensões

- **Onde:** `EventCard.jsx:147`, `eventos/[slug]/page.jsx:153`, `GalleryEventCard.jsx:28`,
  `GalleryPhotoModal.jsx`, `CalendarEventItem.jsx` — todas via `<img>` comum
  (`CardMedia`/`Box component="img"`).
- **Problema:** o navegador baixa o arquivo original em qualquer tamanho de tela, sem
  `width`/`height` (causa salto de layout). Na galeria, a miniatura é o mesmo arquivo da foto
  cheia (`thumb: foto.url` em `src/services/galleryService.js:18`).
- **Cuidado:** `next/image` consome cota de otimização da Vercel, e este projeto já estourou
  limites do plano Hobby. Avaliar antes de adotar.
- **Proposta, do mais barato ao mais caro:**
  1. `aspect-ratio`/dimensões fixas e `decoding="async"` em todas; `fetchpriority="high"` na
     imagem principal do detalhe.
  2. Miniaturas reais na galeria: gerar no upload (no `backendeventos`) ou usar a
     transformação de imagem do Supabase Storage, se o plano permitir.
  3. `next/image` só na imagem principal do detalhe, medindo o consumo.

### F7 — Cliente HTTP: 404 vai pro Sentry, timeout não cancela

- **Onde:** `src/lib/apiClient.js` e `src/lib/api/eventosApi.js`.
- **Problemas:**
  - `withRetry` chama `captureError` para qualquer falha, inclusive 404. Todo slug inexistente
    acessado (bots, links antigos) vira evento no Sentry, embora `loadEvent` trate o 404 como
    fluxo normal (`notFound()`).
  - Erro reportado em dobro: `withRetry` captura, e o chamador captura de novo
    (ex.: `Home.loadFeaturedEvents`).
  - O timeout usa `Promise.race`, que desiste de esperar mas **não cancela** o `fetch`; a
    requisição segue viva em segundo plano, gastando tempo de função.
  - `getRecommendedEvents` roda no navegador com `cache: 'no-store'`, então ignora o cache
    HTTP do próprio navegador (a CDN da API continua respondendo do cache dela).
- **Proposta:** não reportar respostas 4xx em `withRetry`; capturar em um lugar só; trocar o
  timeout por `AbortSignal.timeout()`; remover o `no-store` das recomendações.

---

## P2 — Robustez e qualidade

### F8 — Favoritos guardam o evento inteiro no `localStorage`

- **Onde:** `src/store/useFavouritesStore.js:57-73`.
- **Problema:** ao favoritar, o objeto completo do evento é salvo. Se o evento for editado,
  despublicado ou removido, `/favoritos` continua mostrando a cópia antiga para sempre.
- **Proposta:** persistir só os ids (mais um resumo mínimo para exibir offline) e recarregar os
  dados da API ao abrir `/favoritos`; usar `version` + `migrate` do `zustand/persist` para
  converter os favoritos já salvos.
- **Observação:** o `SPRINT.md` atual deixa "mudar a forma dos objetos de evento" fora de
  escopo justamente por causa disso; por isso fica para uma sprint própria.

### F9 — CSP com URL da API fixa; header obsoleto exigido pelo CI

- **Onde:** `next.config.mjs:11` e `:35`; `.github/workflows/ci.yml:67`.
- **Problemas:**
  - `connect-src` tem a URL de produção da API escrita à mão, mas a base é configurável por
    `NEXT_PUBLIC_API_BASE_URL`. Num preview apontando para outra API, as chamadas feitas pelo
    navegador (recomendações) são bloqueadas pelo CSP.
  - `X-XSS-Protection` é obsoleto e os navegadores atuais o ignoram; o CI falha se ele for
    removido.
- **Proposta:** montar `connect-src` a partir da mesma env; remover o header e a checagem do
  CI. `'unsafe-inline'` em `script-src` fica como está: tirar exige nonce por requisição, que
  torna as rotas dinâmicas e desfaz a sprint de ISR.

### F10 — `RichText` sem testes de segurança

- **Onde:** `src/utils/richText.js` (sem arquivo de teste próprio) e `src/components/RichText.jsx`.
- **Contexto:** é o único ponto do app com `dangerouslySetInnerHTML`. O código escapa o HTML
  antes de formatar e só aceita `http(s)` e `mailto` em links — não encontrei falha. Mas
  nenhum teste cobre entrada maliciosa, então uma mudança futura pode abrir XSS sem aviso.
- **Proposta:** `richText.test.js` com casos como `[x](javascript:alert(1))`, aspas dentro da
  URL, `<script>` e `<img onerror>` na descrição, links aninhados.

### F11 — Sentry sem source maps

- **Onde:** `next.config.mjs:54-59` (sem `org`, `project` e `authToken`).
- **Problema:** os erros chegam ao Sentry com stack trace minificado.
- **Proposta:** configurar as três variáveis no ambiente de build da Vercel (ação do dono do
  projeto). A redução de `tracesSampleRate` já está prevista no `SPRINT.md` (T5).

### F12 — CI: E2E não roda, auditoria nunca falha, actions antigas

- **Onde:** `.github/workflows/`.
- **Problemas:**
  - Nenhum workflow executa `pnpm test:e2e`; os 4 specs do Playwright em `e2e/` só rodam na
    máquina de quem lembrar.
  - `pnpm audit` roda com `continue-on-error: true`, então nunca reprova um PR.
  - `actions/checkout`, `setup-node` e `codeql-action` estão em versões antigas (`v4`/`v3`); o
    repositório da API já usa `v7`.
- **Proposta:** job de E2E (Chromium) contra `pnpm build && pnpm start`, com a API mockada;
  auditoria falhando em vulnerabilidade alta ou crítica; aceitar os PRs do Dependabot para as
  actions.

### F13 — Tipos e mocks validados contra o OpenAPI da API

- **Problema:** o projeto é JavaScript sem checagem de tipos, e os mocks em
  `src/test/mocks/handlers.js` são escritos à mão (faltam handlers de `/events/stats/public` e
  `/gallery/albums/public`). Se a API mudar um campo, nada falha até a produção.
- **Proposta:** gerar tipos do `openapi.json` publicado pela API (B13) e usá-los via JSDoc com
  `checkJs`; teste que valida os payloads dos mocks contra o schema. Não exige migrar para
  TypeScript.
- **Depende de:** B13 no backend.

### F14 — Cobertura de testes baixa

- **Onde:** `vitest.config.js:17-22` (55% linhas, 50% funções, 48% branches).
- **Sem teste hoje:** `richText.js`, `usePagination`, `useViewMode`, `usePwa`, `useCountUp`,
  `useInViewport`, `useMediaQuery`, `lib/pwa.js`.
- **Proposta:** cobrir primeiro `richText.js` (F10) e `eventDate.js` no fuso certo (F1); subir
  o piso em passos de 5 pontos a cada sprint.

---

## P3 — Baixo impacto

### F15 — Filtro de data com semântica confusa

- **Onde:** `src/hooks/useEventFilters.js:83-96`.
- **Problema:** com só "de" preenchido, o filtro mostra apenas eventos **naquele dia exato**,
  não "a partir de"; com só "até", idem. Evento com data inválida passa em qualquer filtro.
  Pode ser herança intencional do app antigo — confirmar com o time antes de mexer.

### F16 — Acessibilidade, service worker e comentários desatualizados

- **Acessibilidade:** `textAlign: 'justify'` nos textos longos abre vãos entre palavras no
  mobile; `GalleryEventCard` usa `CardActionArea component="article"` (um `<article>` com
  comportamento de botão). Rodar o `addon-a11y` do Storybook nas páginas principais.
- **Service worker (`public/sw.js`):** guarda toda resposta GET do mesmo domínio sem limite de
  tamanho nem expiração; o cache só é limpo quando `CACHE_VERSION` muda.
- **Comentários desatualizados:** `sitemap.js` (API "ainda não plugada"), `layout.jsx:24`
  (cita `api/sitemap.ts` do app antigo), `.env.example:9` (caminho local `D:\`).

---

## Ordem sugerida

1. **Rápida, sem depender do backend:** F1, F2, F7, F9, F10.
2. **SEO:** F4, F5 (F4 melhora com B6, mas não depende dele).
3. **Com o backend:** F3 (depois de B4), F13 (depois de B13).
4. **Depois:** F6, F8, F11, F12, F14; P3 conforme sobrar tempo.

## Definition of Done

- [ ] F1 e F2 corrigidos, com teste que falhava antes da correção.
- [ ] `/sitemap.xml` lista as páginas de evento.
- [ ] Página de detalhe passa no teste de resultados ricos do Google para `Event`.
- [ ] Nenhuma rota de página voltou a ser dinâmica (`pnpm build` sem `ƒ`).
- [ ] `pnpm test:run`, `pnpm lint` e `pnpm test:e2e` verdes, com o E2E rodando no CI.
- [ ] Nenhum novo `console.log`.
