# 📖 Manual do Usuário

## Introdução

O Himitsu é um sistema de gerenciamento de qualidade para análises químicas farmacêuticas. Este manual orienta o uso das funcionalidades principais.

---

## Acesso ao Sistema

### Login

1. Acesse `http://localhost:3000` (ou URL de produção)
2. Insira seu email e senha
3. Clique em **Entrar**

### Primeiro Acesso

Se ainda não tem conta, clique em **Registrar** e preencha:
- Nome completo
- Email corporativo
- Senha (mínimo 6 caracteres)

> **Nota:** Após o registro, um administrador deve aprovar e definir seu papel (role).

---

## Dashboard

A tela inicial apresenta uma visão geral do laboratório:

### KPIs Principais

| Indicador | Descrição |
|-----------|-----------|
| **Total de Análises** | Quantidade total de análises no sistema |
| **Pendentes** | Análises aguardando validação |
| **Aprovadas** | Análises que passaram no controle de qualidade |
| **Rejeitadas** | Análises fora de especificação |
| **Anomalias** | Análises com desvios detectados |

### Gráficos

- **Tendência**: Evolução das análises ao longo do tempo
- **Status**: Distribuição por status (aprovado/pendente/rejeitado)

---

## Módulo de Análises

### Listar Análises

1. No menu lateral, clique em **Análises**
2. Use os filtros para encontrar análises específicas:
   - **Produto**: Nome do medicamento
   - **Status**: Pendente, Aprovado, Rejeitado
   - **Data**: Período de criação
   - **Lote**: Número do lote

### Criar Nova Análise

**Permissão necessária:** Analista ou Administrador

1. Clique em **Nova Análise**
2. Preencha os campos obrigatórios:

| Campo | Descrição | Exemplo |
|-------|-----------|---------|
| Número do Lote | Identificador único do lote | LOTE-2026-001 |
| Produto | Nome do produto | Salonpas Gel |
| pH | Valor medido de pH | 7.0 |
| Pureza | Percentual de pureza | 99.5% |
| Concentração | mg/mL | 10.2 |
| Viscosidade | cP (centipoise) | 150 |
| Densidade | g/mL | 1.05 |

3. Preencha os **Valores Padrão** (especificações)
4. Clique em **Salvar**

### Detectar Anomalias

1. Abra uma análise existente
2. Clique em **Detectar Anomalias**
3. O sistema compara valores medidos x padrão
4. Anomalias são destacadas com:
   - 🟡 **Warning**: Desvio de 5-10%
   - 🔴 **Critical**: Desvio > 10%

### Aprovar/Rejeitar Análise

**Permissão necessária:** Supervisor ou Administrador

1. Abra a análise em questão
2. Revise os parâmetros e anomalias
3. Adicione observações (opcional)
4. Clique em **Aprovar** ou **Rejeitar**

---

## Parâmetros de Análise

### Tabela de Referência

| Parâmetro | Unidade | Faixa Típica | Limite Desvio |
|-----------|---------|--------------|---------------|
| pH | - | 6.5 - 7.5 | ± 0.5 |
| Pureza | % | > 99.0 | - 1.0% |
| Concentração | mg/mL | Conforme spec | ± 5% |
| Viscosidade | cP | 100 - 200 | ± 10% |
| Densidade | g/mL | 1.00 - 1.10 | ± 2% |

### Interpretação de Resultados

**✅ Aprovado (Verde)**
- Todos os parâmetros dentro da especificação
- Nenhuma anomalia crítica detectada

**⚠️ Atenção (Amarelo)**
- Um ou mais parâmetros com desvio de alerta
- Requer revisão do supervisor

**❌ Rejeitado (Vermelho)**
- Parâmetros fora da especificação
- Anomalias críticas detectadas
- Lote não pode ser liberado

---

## Relatórios

### Tipos Disponíveis

| Relatório | Descrição | Formato |
|-----------|-----------|---------|
| Análise Individual | Detalhes de uma análise | PDF |
| Resumo de Lote | Todas as análises de um lote | PDF/Excel |
| Estatísticas | KPIs do período | Excel |
| Auditoria | Log de alterações | PDF |

### Gerar Relatório

1. Vá em **Relatórios** no menu
2. Selecione o tipo de relatório
3. Configure filtros (período, produto, etc.)
4. Clique em **Gerar**
5. Baixe o arquivo gerado

---

## Papéis de Usuário

### Viewer (Visualizador)

| Pode | Não Pode |
|------|----------|
| Visualizar análises | Criar análises |
| Visualizar dashboard | Editar análises |
| Gerar relatórios | Aprovar/Rejeitar |

### Analyst (Analista)

| Pode | Não Pode |
|------|----------|
| Tudo do Viewer | Aprovar/Rejeitar |
| Criar análises | Gerenciar usuários |
| Editar análises | Configurar sistema |
| Detectar anomalias | |

### Admin (Administrador)

| Pode |
|------|
| Todas as funcionalidades |
| Aprovar/Rejeitar análises |
| Gerenciar usuários |
| Configurar sistema |

---

## Dicas de Uso

### Atalhos de Teclado

| Atalho | Ação |
|--------|------|
| `Ctrl + N` | Nova análise |
| `Ctrl + S` | Salvar |
| `Ctrl + F` | Buscar |
| `Esc` | Fechar modal |

### Boas Práticas

1. **Sempre preencha todos os campos** obrigatórios
2. **Revise os valores** antes de salvar
3. **Adicione observações** quando houver desvios
4. **Execute detecção de anomalias** antes de aprovar
5. **Mantenha rastreabilidade** do lote

---

## Suporte

### Problemas Comuns

**"Não consigo fazer login"**
- Verifique email e senha
- Caps Lock desativado?
- Conta aprovada pelo admin?

**"Análise não salva"**
- Campos obrigatórios preenchidos?
- Valores numéricos válidos?
- Conexão com internet ativa?

**"Não vejo opção de aprovar"**
- Verifique seu papel (role)
- Apenas Supervisor/Admin podem aprovar

### Contato

- **Email**: suporte@himitsu.com.br
- **Telefone**: (92) 9XXXX-XXXX
- **Horário**: Seg-Sex, 8h-18h

---

*Última atualização: Fevereiro 2026*
