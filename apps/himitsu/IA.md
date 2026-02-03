
## 12. Integração com Claude Code

Este projeto pode ser desenvolvido utilizando o **Claude Code** integrado com **Ollama**, permitindo desenvolvimento assistido por IA local e privado.

### 12.1 Configuração do Claude Code com Ollama

Para utilizar o Claude Code com modelos locais do Ollama, configure as seguintes variáveis de ambiente:

```bash
export ANTHROPIC_AUTH_TOKEN=ollama
export ANTHROPIC_BASE_URL=http://localhost:11434
export ANTHROPIC_API_KEY=""
```

### 12.2 Modelos Recomendados para Claude Code

Os seguintes modelos do Ollama são compatíveis com o Claude Code e recomendados para desenvolvimento:

| Modelo | Tamanho | Características | Suporte |
|--------|---------|----------------|---------|
| `qwen3-coder:480b-cloud` | 480B | Codificação avançada, agentic tasks | ✅ Tools, Thinking |
| `glm-4.7` | ~9B | Agente avançado, reasoning, coding | ✅ Tools, Thinking |
| `gpt-oss:20b` | 20B | Reasoning, agentic tasks | ✅ Tools, Thinking |
| `gpt-oss:120b` | 120B | Alto desempenho em reasoning | ✅ Tools, Thinking |
| `deepseek-r1` | 7B/14B/32B/70B | Modelo de reasoning avançado | ✅ Tools, Thinking |
| `qwen3` | 0.6B-235B | Família Qwen com capacidades variadas | ✅ Tools, Thinking |
| `granite3.3` | 2B/8B | Instruction following, tool-calling | ✅ Tools |
| `llama3.1` | 8B/70B/405B | Meta Llama 3.1 com tools | ✅ Tools |
| `mistral` | 7B | Modelo leve com tools | ✅ Tools |
| `codellama` | 7B/13B/34B/70B | Especializado em código | ✅ Tools |

### 12.3 Como Usar

1. **Instalar Claude Code:**
   ```bash
   curl -fsSL https://claude.ai/install.sh | bash
   ```

2. **Executar com modelo Ollama:**
   ```bash
   claude --model qwen3-coder:480b-cloud
   ```

3. **Ou com variáveis inline:**
   ```bash
   ANTHROPIC_AUTH_TOKEN=ollama ANTHROPIC_BASE_URL=http://localhost:11434 ANTHROPIC_API_KEY="" claude --model glm-4.7
   ```

### 12.4 Requisitos dos Modelos

- **Contexto mínimo:** 64k tokens recomendados
- **Suporte a ferramentas:** Necessário para funcionalidades completas
- **Compatibilidade:** API Anthropic-compatible do Ollama

### 12.5 Benefícios da Integração

- Desenvolvimento assistido por IA local
- Privacidade total dos dados
- Sem custos de API externos
- Funcionalidades avançadas de coding agent
- Suporte a múltiplas linguagens e frameworks

---
