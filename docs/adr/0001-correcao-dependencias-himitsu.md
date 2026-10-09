# ADR 0001 — Correção de dependências vulneráveis (himitsu)

- **Status:** Aceito
- **Data:** 2026-02-14
- **Contexto:** Revisão de segurança semanal (alertas Dependabot + npm audit)

## Contexto

O `npm audit` de `apps/himitsu/client` reportou 23 vulnerabilidades
(2 low, 13 moderate, 8 high) e o Dependabot ~100 alertas para `shell-quote`
1.8.3. Achados principais:

1. `shell-quote` 1.8.3 — múltiplas CVEs de injeção de comando (corrigidas
   a partir de 1.8.4); transitivo de ferramentas de build/dev.
2. `katex` 0.11.0–0.18.1 — **GHSA-238p-pmpm-9mq7** (prototype pollution
   bypass), tanto na instância direta quanto na aninhada sob
   `react-katex` (que declara `katex` como dependência regular).
3. `electron` ≤41.10.5 — advisories de sandbox escape; corrigido em
   41.10.6+.
4. `react-router-dom` 6.0.0–7.17.0 — advisory de DoS/URL parsing;
   corrigido em 7.18.1+.
5. `vite` ≤6.4.2 — três advisories de dev server (path traversal em
   `.map`, bypass de `server.fs.deny` no Windows, NTLMv2 via
   `launch-editor`); corrigidas em 6.4.3+.
6. `brace-expansion` ≤1.1.20 (instância 1.x sob `minimatch@3`),
   `postcss-selector-parser` <7.1.6 e `esbuild` <0.25.12 — transitivos
   de dev/build.

## Decisão

No `apps/himitsu/client/package.json`:

1. **Overrides npm** (aplicam-se a toda a árvore transitiva):
   - `"shell-quote": "^1.8.4"` (também no `apps/himitsu/package.json`);
   - `"minimatch@3": { "brace-expansion": "^1.1.21" }` — override
     *aninhado por pai e versão*, para não rebaixar as instâncias 2.x/5.x
     (seguras) usadas por `@electron/universal` e `app-builder-lib`;
   - `"react-katex": { "katex": "^0.19.0" }` — força a instância aninhada
     (o bump direto não a alcança);
   - `"postcss-selector-parser": "^7.1.6"`;
   - `"esbuild": "^0.25.12"` (o advisory afeta apenas o dev server).
2. **Bumps diretos:** `katex` → `^0.19.0`, `electron` → `^41.10.7`,
   `react-router-dom` → `^7.18.4` (v7 mantém compatibilidade com as APIs
   v6 usadas no app e com React 18), `vite` → `^6.4.4` (o
   `@vitejs/plugin-react` 4.7.0 declara suporte a vite ^6).
3. **Riscos aceitos (sem correção existente em nenhuma versão):**
   - `braces` (high, GHSA-vfj7-8cjw-p6xm) — todas as versões são
     vulneráveis; usado apenas pelo `chokidar` 3 (watcher do Tailwind 3)
     em desenvolvimento. A correção oficial exigiria `tailwindcss@4`
     (mudança de quebra).
   - `sprintf-js` (moderate, GHSA-hp3w-g68c-fv3c) — todas as versões são
     vulneráveis; usado apenas por `electron-builder` em tempo de build.
4. **Lockfiles pnpm obsoletos removidos** (`apps/himitsu/pnpm-lock.yaml`
   e `apps/himitsu/client/pnpm-lock.yaml`): sem atualização desde
   2026-02-21, sem qualquer referência a pnpm em scripts ou READMEs, e
   desalinhados dos manifestos atuais — o projeto usa npm
   (`package-lock.json` mantido). Os 98 alertas Dependabot associados
   eram falsos positivos de árvore abandonada.
5. **Sub-projeto `anki_virtual/ankivirtual`** (segunda rodada da
   revisão):
   - `requirements.txt`: `python-multipart` 0.0.6 → **0.0.32**
     (GHSA-fjxv-7rqg-78g4, GHSA-92qg-gj3f-9q8f e afins — parsing de
     multipart no FastAPI; bump adicional de 0.0.20 para 0.0.32 porque
     advisories posteriores — GHSA-5rvq-cxj2-64vf, GHSA-v9pg-7xvm-68hf,
     GHSA-6jv3-5f52-599m, GHSA-vffw-93wf-4j4q, GHSA-pp6c-gr5w-3c5g,
     GHSA-mj87-hwqh-73pj, GHSA-wp53-j4wj-2cfg — exigem ≥ 0.0.22/0.0.26/
     0.0.27/0.0.30/0.0.31).
   - `frontend/package.json`: `vite` ^4.1.0 → **^6.4.4** e
     `@vitejs/plugin-react` ^3.1.0 → **^4.7.0** (mesmos advisories de
     dev server corrigidos no client); `react-router-dom` ^6.8.1 →
     **^7.18.4**. Audit do frontend: 0 vulnerabilidades; build validado.
     O frontend não mantém lockfile commitado — apenas os ranges do
     manifesto foram elevados.

## Consequências

- **Positivas:** 23 → 13 achados de audit no client, sendo os 13
  restantes exclusivamente dos dois riscos aceitos (dev-only, sem
  correção upstream). Build de produção (`vite build`) validado após os
  bumps. Sub-projeto anki_virtual com audit limpo e build validado.
- **Negativas:** overrides exigem atenção na revisão semanal; a
  migração para Tailwind 4 eliminará o risco do `braces`.
- **Validação:** `npm run build` concluído com sucesso (vite 6.4.4,
  esbuild 0.25.12, react-router-dom 7, katex 0.19).
