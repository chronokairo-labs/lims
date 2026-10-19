# ADR 0002 — Endurecimento de segurança (CORS, bind de rede e remoção de conteúdo sensível)

- **Status:** Aceito
- **Data:** 2026-10-19

## Contexto

A revisão de segurança identificou, no subprojeto `apps/himitsu`:

1. **CORS permissivo com credentials (MÉDIO):** a API FastAPI
   (`anki_virtual/ankivirtual/main.py`) usava
   `allow_origins=["*"]` combinado com `allow_credentials=True`. Essa
   combinação é inválida segundo a especificação Fetch (browsers ignoram
   o wildcard com credentials) e, quando "corrigida" por middlewares que
   refletem a origem, permite roubo de credenciais entre sites. A API
   R/Plumber (`server/R/plumber_api.R`) tinha o equivalente manual,
   respondendo `Access-Control-Allow-Origin: *` para qualquer origem.
2. **Bind em todas as interfaces:** tanto o `uvicorn.run` do main.py
   (`host="0.0.0.0"`) quanto o servidor R (`Sys.getenv("HOST", "0.0.0.0")`)
   expunham as APIs de desenvolvimento em todas as interfaces de rede
   por padrão.
3. **Conteúdo sensível versionado:** `docs/_legacy/chat.md` era uma
   transcrição de conversa privada (WhatsApp) contendo nomes de pessoas,
   e-mail pessoal, valores de orçamento e nome de cliente — informação
   que não deve estar em repositório.

## Decisão

1. **CORS por allowlist via ambiente:** a variável `ANKI_ALLOWED_ORIGINS`
   (origens separadas por vírgula) define as origens permitidas, com
   padrão restrito a `http://localhost:3000` e
   `http://127.0.0.1:3000` (porta do Vite dev server do frontend).
   `allow_credentials` só é ativado quando não há `"*"` na lista —
   nunca com wildcard. O filtro R aplica a mesma allowlist e só emite
   cabeçalhos CORS quando a origem da requisição corresponde a uma
   entrada permitida (fail-closed), incluindo `Vary: Origin` para cache.
2. **Bind loopback por padrão:** o FastAPI passa a escutar em
   `127.0.0.1` (env `HOST`/`PORT` para mudar) e o servidor R adota o
   mesmo padrão. `reload=False` explícito no uvicorn (sem modo debug).
3. **Remoção do chat.md:** arquivo removido do repositório por conter
   dados pessoais e comerciais de terceiros.

## Consequências

- O fluxo de desenvolvimento local (frontend Vite na porta 3000 →
  API na 8000/5000) continua funcionando sem configuração adicional.
- Ambientes que precisem de CORS aberto ou de exposição em rede devem
  configurar explicitamente `ANKI_ALLOWED_ORIGINS` e `HOST`, assumindo
  o risco conscientemente.
- O histórico do Git ainda contém o chat.md removido; por ser repositório
  pessoal e o conteúdo não conter credenciais de acesso, optou-se por não
  reescrever o histórico (proibido force push). Se necessário, um
  history rewrite futuro poderá purgar o arquivo.
