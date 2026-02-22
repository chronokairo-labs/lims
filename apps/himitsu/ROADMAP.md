# Himitsu - Roadmap de Desenvolvimento

## 📊 Status Atual: MVP v1.1.0

**Aplicativo Desktop Electron** para análise de amostragem química.

---

## ✅ Módulos Implementados (MVP)

### 1. Teste de Dixon ✅
- Detecção de outliers em séries analíticas
- Níveis de confiança: 90%, 95%, 99%
- Tabela de valores críticos (n=3 a n=30)
- Cálculo de Q estatístico (mínimo e máximo)
- Remoção automática de outliers
- Visualização com painel de fórmulas LaTeX

### 2. Estatística Descritiva ✅
- **Tendência Central:** Média, Mediana, Moda
- **Dispersão:** Desvio Padrão, Variância, CV%, Amplitude, IQR, Erro Padrão
- **Distribuição:** Quartis, Assimetria (Skewness), Curtose
- **Intervalo de Confiança:** 95%
- **Interpretação automática:** Simetria, tipo de curtose, variabilidade

### 3. SVD - Concentração ✅
- Decomposição em Valores Singulares
- Normalização Z-score
- Variância explicada por componente
- Scores e Loadings
- Identificação de componentes importantes
- Gráfico Scree Plot

### 4. SVD - Pureza ✅
- Análise de perfis de impurezas
- Score de anomalia por amostra
- Detecção de amostras anômalas
- Ranking de contribuição de impurezas
- Score de pureza geral (%)

### 5. PCA - Análise de Componentes Principais ✅
- Autovalores e Autovetores
- Critério de Kaiser (eigenvalue > 1)
- Variância explicada acumulada
- Scores (projeção das amostras)
- Loadings (contribuição das variáveis)
- Matriz de correlação
- Biplot interativo

### 6. Relatórios ✅
- Geração de relatório consolidado
- Exportação em formato texto
- Metadados (autor, data, versão)
- Sumário executivo

### 7. Amostragem Simples ✅
- Entrada manual de dados
- Importação CSV
- Organização por lote

### 8. Interface ✅
- Tema laboratorial (Light/Dark)
- Sidebar com navegação
- Header fixo
- Painel de fórmulas com KaTeX
- Cópia de fórmulas LaTeX

---

## 🚧 Módulos de Controle de Qualidade (A Implementar)

### Fase 1: Técnicas Analíticas Instrumentais

#### 1.1 UV/Vis - Espectrofotometria 🔲
- [ ] Lei de Beer-Lambert: A = ε × c × l
- [ ] Cálculo de absorbância e transmitância
- [ ] Curva de calibração com regressão linear
- [ ] Cálculo de concentração desconhecida
- [ ] Fator de diluição
- [ ] Verificação de linearidade (R² ≥ 0.999)

#### 1.2 Titulação Volumétrica 🔲
- [ ] Titulação ácido-base
- [ ] Titulação redox
- [ ] Titulação complexométrica (EDTA)
- [ ] Cálculo de concentração: C₁V₁ = C₂V₂
- [ ] Cálculo de teor (%)
- [ ] Fator de correção do titulante

#### 1.3 HPLC - Cromatografia Líquida 🔲
- [ ] Tempo de retenção (tR)
- [ ] Área e altura de pico
- [ ] Resolução: Rs = 2(tR₂ - tR₁)/(W₁ + W₂)
- [ ] Fator de cauda (Tailing)
- [ ] Pratos teóricos (N)
- [ ] System Suitability Test (SST)
- [ ] Pureza cromatográfica (%)

#### 1.4 CG - Cromatografia Gasosa 🔲
- [ ] Análise de compostos voláteis
- [ ] Identificação por tempo de retenção
- [ ] Área normalizada (%)
- [ ] Limite de solvente residual

#### 1.5 FTIR - Espectroscopia IR 🔲
- [ ] Upload de espectros
- [ ] Identificação de grupos funcionais
- [ ] Comparação de espectros (correlação)
- [ ] Biblioteca de referência

#### 1.6 AA - Absorção Atômica 🔲
- [ ] Quantificação de metais pesados
- [ ] Curva de calibração
- [ ] Limite de detecção (LD)
- [ ] Limite de quantificação (LQ)

---

### Fase 2: Controle de Água Purificada

#### 2.1 Parâmetros Farmacopeia Brasileira 🔲
- [ ] Condutividade (≤1.3 µS/cm a 25°C)
- [ ] TOC - Carbono Orgânico Total (≤500 ppb)
- [ ] pH (5.0 - 7.0)
- [ ] Endotoxinas bacterianas
- [ ] Contagem microbiana

#### 2.2 Monitoramento 🔲
- [ ] Registro de pontos de coleta
- [ ] Trending temporal
- [ ] Alertas de especificação
- [ ] Gráficos de controle (Shewhart)
- [ ] Capacidade do processo (Cp, Cpk)

---

### Fase 3: Gestão de Laboratório

#### 3.1 Metodologia 5S 🔲
- [ ] Seiri (Utilização) - Checklist
- [ ] Seiton (Organização) - Checklist
- [ ] Seiso (Limpeza) - Checklist
- [ ] Seiketsu (Padronização) - Checklist
- [ ] Shitsuke (Disciplina) - Checklist
- [ ] Score de auditoria
- [ ] Histórico de auditorias

#### 3.2 Equipamentos Analíticos 🔲
- [ ] Cadastro de equipamentos
- [ ] Cronograma de manutenção preventiva
- [ ] Registro de calibrações
- [ ] Qualificação de Instalação (IQ)
- [ ] Qualificação de Operação (OQ)
- [ ] Qualificação de Performance (PQ)
- [ ] Alertas de vencimento

#### 3.3 Reagentes Químicos 🔲
- [ ] Controle de estoque
- [ ] Registro de lote e validade
- [ ] Rastreabilidade
- [ ] FISPQ (Ficha de Segurança)
- [ ] Reagentes controlados (Exército/PF)
- [ ] Alertas de validade

---

### Fase 4: Documentação e Processos

#### 4.1 POPs - Procedimentos Operacionais Padrão 🔲
- [ ] Editor de documentos
- [ ] Controle de versões
- [ ] Workflow de aprovação
- [ ] Assinatura eletrônica
- [ ] Lista mestra de documentos

#### 4.2 Registros de Análise 🔲
- [ ] Formulários eletrônicos
- [ ] Assinatura eletrônica
- [ ] Rastreabilidade completa
- [ ] Anexo de dados brutos
- [ ] Cálculos automáticos

#### 4.3 Controle de Mudanças 🔲
- [ ] Formulário de solicitação
- [ ] Avaliação de impacto
- [ ] Workflow de aprovação
- [ ] Histórico de alterações
- [ ] Ações de implementação

---

### Fase 5: Validação de Métodos (RDC 166 ANVISA)

#### 5.1 Parâmetros de Validação 🔲
- [ ] **Seletividade/Especificidade**
  - Análise de interferentes
  - Placebo, degradação forçada
- [ ] **Linearidade**
  - Curva de calibração (5+ níveis)
  - Coeficiente de correlação (r ≥ 0.99)
  - Equação da reta (y = ax + b)
  - Análise de resíduos
- [ ] **Faixa de Trabalho**
  - Concentração mínima e máxima
- [ ] **Precisão**
  - Repetibilidade (mesmo dia, mesmo analista)
  - Precisão intermediária (dias diferentes)
  - Reprodutibilidade (laboratórios diferentes)
  - CV% ≤ critério
- [ ] **Exatidão**
  - Recuperação (%)
  - 80-120% para impurezas
  - 98-102% para teor
- [ ] **Robustez**
  - Variação de parâmetros
  - Design de experimentos (DoE)
- [ ] **Limite de Detecção (LD)**
  - LD = 3.3 × σ / S
- [ ] **Limite de Quantificação (LQ)**
  - LQ = 10 × σ / S

#### 5.2 Relatórios de Validação 🔲
- [ ] Protocolo de validação
- [ ] Relatório automático
- [ ] Critérios ANVISA/FDA/ICH Q2(R1)
- [ ] Conclusão de conformidade

---

### Fase 6: Gestão de Qualidade

#### 6.1 Investigação de Desvios 🔲
- [ ] Registro de não-conformidades
- [ ] Classificação (crítico, maior, menor)
- [ ] Análise de causa raiz:
  - Diagrama de Ishikawa (espinha de peixe)
  - 5 Porquês
- [ ] CAPA (Ações Corretivas e Preventivas)
- [ ] Prazo e responsável
- [ ] Verificação de eficácia

#### 6.2 OOS - Out of Specification 🔲
- [ ] **Fase 1: Investigação Laboratorial**
  - Checklist de erro de laboratório
  - Verificação de cálculos
  - Verificação de equipamento
  - Verificação de reagentes
- [ ] **Fase 2: Investigação Completa**
  - Revisão do processo
  - Análise de tendência
  - Decisão sobre o lote
- [ ] Fluxo de aprovação
- [ ] Relatório de investigação

#### 6.3 Conformidade Regulatória 🔲
- [ ] Checklist BPL (Boas Práticas de Laboratório)
- [ ] Checklist BPF (Boas Práticas de Fabricação)
- [ ] Preparação para auditorias
- [ ] Registro de auditorias internas

---

### Fase 7: Análises por Tipo de Material

#### 7.1 Matérias-Primas 🔲
- [ ] Princípios ativos
  - Teor (%)
  - Pureza cromatográfica
  - Impurezas conhecidas/desconhecidas
- [ ] Excipientes
  - Identificação (FTIR)
  - Especificações físico-químicas

#### 7.2 Material de Embalagem 🔲
- [ ] Testes físicos
  - Espessura
  - Resistência à tração
- [ ] Compatibilidade

#### 7.3 Produto Intermediário 🔲
- [ ] Controle em processo
- [ ] Parâmetros críticos

#### 7.4 Produto Acabado 🔲
- [ ] Especificações de liberação
- [ ] Estudo de estabilidade
- [ ] Certificado de análise

#### 8. Implementar Solucoes pras falhas dos softwares atuais 🔲
Com base em estudos sobre controle de qualidade farmacêutico, os softwares usados atualmente apresentam algumas **falhas recorrentes** e há **soluções potenciais** que ainda não estão plenamente implementadas:

---

### Principais falhas dos softwares de controle de qualidade
- **Integração limitada**  
  Muitos sistemas não se comunicam bem entre si (ERP, LIMS, equipamentos analíticos), gerando retrabalho e inconsistências.  [SciELO - Brasil](https://www.scielo.br/j/cadsc/a/zdJBkFCB9tKdFSg897P4Bvb/?format=html)  

- **Baixa automação de investigações de desvios (OOS/OOT)**  
  A análise de desvios de qualidade ainda depende fortemente de registros manuais e relatórios separados.  [Publicações do Conselho Federal de Farmácia](https://revistas.cff.org.br/infarma/article/download/2863/pdf/10652)  

- **Dificuldade em lidar com novas categorias de medicamentos**  
  Genéricos, biossimilares e nanomedicamentos exigem protocolos específicos que nem sempre são suportados pelos softwares atuais.  [SciELO - Brasil](https://www.scielo.br/j/cadsc/a/zdJBkFCB9tKdFSg897P4Bvb/?format=html)  

- **Gestão documental pouco dinâmica**  
  POPs, protocolos e relatórios de validação muitas vezes ficam em sistemas estáticos, sem versionamento inteligente ou rastreabilidade avançada.  [ICTQ - Instituto de Ciência, Tecnologia e Qualidade](https://ictq.com.br/industria-farmaceutica/590-as-11-ferramentas-de-garantia-da-qualidade-na-industria-farmaceutica)  

- **Monitoramento de reagentes e insumos**  
  Falta integração com órgãos reguladores (Exército, Polícia Federal) para controle em tempo real de reagentes controlados.  [SciELO - Brasil](https://www.scielo.br/j/cadsc/a/zdJBkFCB9tKdFSg897P4Bvb/?format=html)  

---

### Soluções que poderiam ser incorporadas
- **Plataforma integrada única**  
  Conectar ERP, LIMS e equipamentos analíticos em tempo real, eliminando duplicidade de registros.  

- **Inteligência artificial para desvios de qualidade**  
  Algoritmos que identifiquem padrões em OOS/OOT e sugiram causas prováveis automaticamente.  

- **Módulos específicos para novas classes de medicamentos**  
  Softwares com fluxos adaptados para biossimilares, nanomedicamentos e terapias avançadas.  

- **Gestão documental inteligente**  
  Versionamento automático, rastreabilidade completa e alertas de atualização de POPs e protocolos.  

- **Integração regulatória digital**  
  Comunicação direta com sistemas de órgãos reguladores para monitoramento de reagentes controlados em tempo real.  

- **Dashboards preditivos**  
  Indicadores de risco de falhas no processo, antecipando problemas antes que ocorram.  

---

👉 Em resumo: os softwares atuais cumprem funções básicas de registro e análise, mas ainda carecem de **integração, automação inteligente e adaptação regulatória**. A evolução passa por incorporar **IA, interoperabilidade e gestão documental avançada**.  

---

## 📈 Prioridade de Implementação

| Ordem | Módulo | Complexidade | Valor | Status |
|-------|--------|--------------|-------|--------|
| ✅ | Dixon, Descritiva, SVD, PCA | Média | Alto | **Pronto** |
| 1 | UV/Vis (Beer-Lambert) | Baixa | Alto | 🔲 |
| 2 | Titulação | Baixa | Alto | 🔲 |
| 3 | Validação RDC 166 | Média | Muito Alto | 🔲 |
| 4 | Controle de Água | Média | Alto | 🔲 |
| 5 | HPLC/SST | Média | Alto | 🔲 |
| 6 | Gestão de Reagentes | Baixa | Médio | 🔲 |
| 7 | POPs e Registros | Alta | Alto | 🔲 |
| 8 | OOS/Desvios | Média | Alto | 🔲 |
| 9 | Equipamentos | Média | Médio | 🔲 |
| 10 | 5S | Baixa | Médio | 🔲 |

---

## 🏗️ Arquitetura Técnica - Opções de Organização

### Opção A: Por Domínio Funcional (Recomendada)
Agrupa por área de responsabilidade do laboratório.

```
src/
├── pages/
│   ├── Dashboard.jsx
│   │
│   ├── analysis/                    # Todas as análises
│   │   ├── statistical/             # Análises estatísticas
│   │   │   ├── Dixon.jsx
│   │   │   ├── Descriptive.jsx
│   │   │   ├── PCA.jsx
│   │   │   ├── SvdConcentration.jsx
│   │   │   └── SvdPurity.jsx
│   │   ├── instrumental/            # Técnicas instrumentais
│   │   │   ├── UVVis.jsx
│   │   │   ├── HPLC.jsx
│   │   │   ├── GC.jsx
│   │   │   ├── FTIR.jsx
│   │   │   └── AA.jsx
│   │   ├── volumetric/              # Volumetria
│   │   │   └── Titration.jsx
│   │   └── validation/              # Validação de métodos
│   │       └── MethodValidation.jsx
│   │
│   ├── laboratory/                  # Gestão do laboratório
│   │   ├── Samples.jsx
│   │   ├── Equipment.jsx
│   │   ├── Reagents.jsx
│   │   ├── PurifiedWater.jsx
│   │   └── FiveS.jsx
│   │
│   ├── quality/                     # Sistema de qualidade
│   │   ├── Deviations.jsx
│   │   ├── OOS.jsx
│   │   └── CAPA.jsx
│   │
│   ├── documentation/               # Documentação
│   │   ├── SOPs.jsx
│   │   ├── Records.jsx
│   │   └── ChangeControl.jsx
│   │
│   └── reports/                     # Relatórios
│       └── Reports.jsx
│
├── components/
│   ├── common/                      # Componentes reutilizáveis
│   │   ├── DataTable.jsx
│   │   ├── Chart.jsx
│   │   ├── FormField.jsx
│   │   └── Modal.jsx
│   ├── layout/
│   │   ├── Layout.jsx
│   │   ├── Header.jsx
│   │   ├── Sidebar.jsx
│   │   └── FormulaPanel.jsx
│   └── analysis/                    # Componentes específicos de análise
│       ├── CalibrationCurve.jsx
│       ├── ResultsTable.jsx
│       └── SpectrumViewer.jsx
│
├── hooks/
├── services/
└── utils/
```

---

### Opção B: Por Técnica/Tipo de Análise
Ideal se o foco principal são as técnicas analíticas.

```
src/pages/
├── Dashboard.jsx
├── Samples.jsx
├── Reports.jsx
│
├── chromatography/                  # Cromatografia
│   ├── HPLC.jsx
│   └── GC.jsx
│
├── spectroscopy/                    # Espectroscopia
│   ├── UVVis.jsx
│   ├── FTIR.jsx
│   └── AA.jsx
│
├── volumetry/                       # Volumetria
│   └── Titration.jsx
│
├── statistics/                      # Estatística
│   ├── Dixon.jsx
│   ├── Descriptive.jsx
│   ├── PCA.jsx
│   └── SVD.jsx
│
├── validation/                      # Validação
│   └── MethodValidation.jsx
│
├── management/                      # Gestão
│   ├── Equipment.jsx
│   ├── Reagents.jsx
│   ├── Water.jsx
│   ├── SOPs.jsx
│   └── FiveS.jsx
│
└── quality/                         # Qualidade
    ├── Deviations.jsx
    └── OOS.jsx
```

---

### Opção C: Por Fluxo de Trabalho
Organizado pela sequência natural do trabalho analítico.

```
src/pages/
├── Dashboard.jsx
│
├── 1-input/                         # Entrada de dados
│   ├── Samples.jsx
│   ├── DataImport.jsx
│   └── BatchEntry.jsx
│
├── 2-preparation/                   # Preparação
│   ├── Equipment.jsx
│   ├── Reagents.jsx
│   └── Standards.jsx
│
├── 3-analysis/                      # Execução de análises
│   ├── Dixon.jsx
│   ├── Descriptive.jsx
│   ├── UVVis.jsx
│   ├── HPLC.jsx
│   ├── Titration.jsx
│   ├── PCA.jsx
│   └── ...
│
├── 4-validation/                    # Validação e verificação
│   ├── MethodValidation.jsx
│   ├── SystemSuitability.jsx
│   └── OOS.jsx
│
├── 5-output/                        # Saídas
│   ├── Reports.jsx
│   ├── Certificates.jsx
│   └── Export.jsx
│
└── 6-management/                    # Gestão
    ├── SOPs.jsx
    ├── Deviations.jsx
    ├── ChangeControl.jsx
    └── FiveS.jsx
```

---

### Opção D: Flat com Prefixos (Simples)
Todas as páginas no mesmo nível, usando prefixos para agrupar.

```
src/pages/
├── Dashboard.jsx
│
├── Analysis_Dixon.jsx
├── Analysis_Descriptive.jsx
├── Analysis_PCA.jsx
├── Analysis_SVD.jsx
├── Analysis_UVVis.jsx
├── Analysis_HPLC.jsx
├── Analysis_GC.jsx
├── Analysis_FTIR.jsx
├── Analysis_AA.jsx
├── Analysis_Titration.jsx
│
├── Lab_Samples.jsx
├── Lab_Equipment.jsx
├── Lab_Reagents.jsx
├── Lab_Water.jsx
├── Lab_FiveS.jsx
│
├── Quality_Deviations.jsx
├── Quality_OOS.jsx
├── Quality_CAPA.jsx
│
├── Doc_SOPs.jsx
├── Doc_Records.jsx
├── Doc_ChangeControl.jsx
│
├── Validation_Methods.jsx
│
└── Reports.jsx
```

---

### Comparativo

| Critério | Opção A | Opção B | Opção C | Opção D |
|----------|---------|---------|---------|---------|
| Escalabilidade | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ | ⭐ |
| Facilidade de navegação | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐ |
| Manutenção | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ | ⭐⭐⭐ |
| Separação de responsabilidades | ⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐ | ⭐ |
| Padrão da indústria | ⭐⭐⭐ | ⭐⭐ | ⭐ | ⭐⭐ |
| Simplicidade | ⭐⭐ | ⭐⭐ | ⭐ | ⭐⭐⭐ |

**Recomendação:** Opção A (Por Domínio Funcional) - mais profissional e escalável.

---

### Estrutura do Engine (Electron)

```
electron/
├── engines/
│   ├── statisticsEngine.js      # Dixon, Descriptive, etc
│   ├── chromatographyEngine.js  # HPLC, GC
│   ├── spectroscopyEngine.js    # UV, FTIR, AA
│   ├── volumetryEngine.js       # Titulação
│   └── validationEngine.js      # RDC 166
│
├── utils/
│   ├── calculations.js          # Funções matemáticas
│   ├── statistics.js            # Funções estatísticas
│   └── formatters.js            # Formatação de resultados
│
├── preload.js
└── main.js
```

---

### Estrutura Atual vs Proposta

```
ATUAL                              PROPOSTA (Opção A)
─────────────────────────────────────────────────────────
pages/                             pages/
├── Dashboard.jsx          →       ├── Dashboard.jsx
├── Samples.jsx            →       ├── laboratory/Samples.jsx
├── Dixon.jsx              →       ├── analysis/statistical/Dixon.jsx
├── Descriptive.jsx        →       ├── analysis/statistical/Descriptive.jsx
├── SvdConcentration.jsx   →       ├── analysis/statistical/SvdConcentration.jsx
├── SvdPurity.jsx          →       ├── analysis/statistical/SvdPurity.jsx
├── PCA.jsx                →       ├── analysis/statistical/PCA.jsx
└── Reports.jsx            →       └── reports/Reports.jsx
```

---

## 📚 Referências Normativas

- **ANVISA RDC 166/2017** - Validação de Métodos Analíticos
- **ICH Q2(R1)** - Validation of Analytical Procedures
- **Farmacopeia Brasileira 6ª Ed.** - Água Purificada
- **ISO/IEC 17025** - Requisitos para Laboratórios
- **BPL** - Boas Práticas de Laboratório (INMETRO)
- **BPF** - Boas Práticas de Fabricação (ANVISA RDC 301/2019)

---

## 📝 Changelog

### v1.1.0 (2026-02-21)
- Fix: Electron production build (HashRouter)
- Fix: Dev/Prod mode detection
- Add: Windows app icon

### v1.0.0 (2026-02-21)
- Initial MVP release
- Dixon Test, Descriptive Statistics, SVD, PCA
- Formula Panel with KaTeX
- Light/Dark theme

---

*Documento atualizado em: 21/02/2026*
