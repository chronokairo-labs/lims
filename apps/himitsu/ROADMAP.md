# Himitsu - Roadmap de Desenvolvimento

## 📊 Status Atual: v2.0.0

**Aplicativo Desktop Electron** para análise de amostragem química e controle de qualidade.

---

## ✅ Módulos Implementados

### MVP Original ✅

#### 1. Teste de Dixon ✅
- Detecção de outliers em séries analíticas
- Níveis de confiança: 90%, 95%, 99%
- Tabela de valores críticos (n=3 a n=30)
- Cálculo de Q estatístico (mínimo e máximo)
- Remoção automática de outliers
- Visualização com painel de fórmulas LaTeX

#### 2. Estatística Descritiva ✅
- **Tendência Central:** Média, Mediana, Moda
- **Dispersão:** Desvio Padrão, Variância, CV%, Amplitude, IQR, Erro Padrão
- **Distribuição:** Quartis, Assimetria (Skewness), Curtose
- **Intervalo de Confiança:** 95%
- **Interpretação automática:** Simetria, tipo de curtose, variabilidade

#### 3. SVD - Concentração ✅
- Decomposição em Valores Singulares
- Normalização Z-score
- Variância explicada por componente
- Scores e Loadings
- Identificação de componentes importantes
- Gráfico Scree Plot

#### 4. SVD - Pureza ✅
- Análise de perfis de impurezas
- Score de anomalia por amostra
- Detecção de amostras anômalas
- Ranking de contribuição de impurezas
- Score de pureza geral (%)

#### 5. PCA - Análise de Componentes Principais ✅
- Autovalores e Autovetores
- Critério de Kaiser (eigenvalue > 1)
- Variância explicada acumulada
- Scores (projeção das amostras)
- Loadings (contribuição das variáveis)
- Matriz de correlação
- Biplot interativo

### Técnicas Instrumentais ✅ (v1.2.0 - v1.3.0)

#### 6. UV/Vis - Espectrofotometria ✅
- [x] Lei de Beer-Lambert: A = ε × c × l
- [x] Curva de calibração com regressão linear
- [x] Cálculo de concentração desconhecida
- [x] Fator de diluição
- [x] Verificação de linearidade (R² ≥ 0.99)
- [x] Análise de resíduos

#### 7. Titulação Volumétrica ✅
- [x] Titulação ácido-base
- [x] Titulação redox
- [x] Titulação complexométrica (EDTA)
- [x] Titulação de precipitação
- [x] Cálculo de concentração: C₁V₁ = C₂V₂
- [x] Cálculo de teor (%)
- [x] Fator de correção do titulante
- [x] Múltiplas replicatas com CV%

#### 8. HPLC - Cromatografia Líquida ✅
- [x] Tempo de retenção (tR)
- [x] Área e altura de pico
- [x] Resolução: Rs = 2(tR₂ - tR₁)/(W₁ + W₂)
- [x] Fator de cauda (Tailing)
- [x] Pratos teóricos (N)
- [x] System Suitability Test (SST)
- [x] CV% área e tempo de retenção

#### 9. CG - Cromatografia Gasosa ✅ (v1.7.0)
- [x] Solventes residuais ICH Q3C
- [x] Limites Classe 1/2/3 (ppm)
- [x] Área normalizada (%)
- [x] Parâmetros de método (coluna, gás, temperaturas)
- [x] Split ratio e volume de injeção
- [x] Identificação de solventes por tempo de retenção

#### 10. FTIR - Espectroscopia Infravermelho ✅ (v1.7.0)
- [x] Identificação de grupos funcionais
- [x] 20+ grupos de referência (OH, NH, C=O, etc.)
- [x] Comparação de espectros
- [x] Score de similaridade (%)
- [x] Faixas de absorção características
- [x] Intensidade e atribuição de picos

#### 11. AA - Absorção Atômica ✅ (v1.7.0)
- [x] Curva de calibração (5 pontos)
- [x] Regressão linear (y = ax + b)
- [x] Cálculo de LD (3.3 × syx / a)
- [x] Cálculo de LQ (10 × syx / a)
- [x] Limites de metais pesados (Pb, Cd, As, Hg, etc.)
- [x] Concentração de amostras desconhecidas

### Controle de Qualidade ✅ (v1.3.0)

#### 12. Água Purificada ✅
- [x] Condutividade (≤1.3 µS/cm @ 25°C)
- [x] TOC - Carbono Orgânico Total (≤500 ppb)
- [x] pH (5.0 - 7.0)
- [x] Endotoxinas bacterianas (≤0.25 UE/mL)
- [x] Contagem microbiana (≤100 UFC/mL)
- [x] Pontos de coleta configuráveis
- [x] Trending temporal (gráficos)
- [x] Status por ponto de coleta

#### 13. Validação RDC 166 ✅
- [x] **Linearidade** (5+ níveis, r ≥ 0.99)
  - Curva de calibração
  - Coeficiente de correlação (r) e determinação (r²)
  - Equação da reta (y = ax + b)
  - Análise de resíduos
- [x] **Precisão** (repetibilidade)
  - 6 determinações
  - CV% ≤ critério
- [x] **Exatidão** (recuperação)
  - 3 níveis (80%, 100%, 120%)
  - Recuperação 98-102% para teor
- [x] **Limite de Detecção (LD)**
  - LD = 3.3 × σ / S
- [x] **Limite de Quantificação (LQ)**
  - LQ = 10 × σ / S

### Sistema ✅

#### 14. Relatórios ✅
- Geração de relatório consolidado
- Exportação em formato texto
- Metadados (autor, data, versão)
- Sumário executivo

#### 15. Amostragem Simples ✅
- Entrada manual de dados
- Importação CSV
- Organização por lote

#### 16. Interface ✅
- Tema laboratorial (Light/Dark)
- Sidebar com navegação por workflow
- Header fixo
- Painel de fórmulas com KaTeX
- Cópia de fórmulas LaTeX

---

## 🚧 Módulos Pendentes

### Técnicas Analíticas (Próximas)

#### CG - Cromatografia Gasosa 🔲
- [ ] Análise de compostos voláteis
- [ ] Identificação por tempo de retenção
- [ ] Área normalizada (%)
- [ ] Limite de solvente residual

#### FTIR - Espectroscopia IR 🔲
- [ ] Upload de espectros
- [ ] Identificação de grupos funcionais
- [ ] Comparação de espectros (correlação)
- [ ] Biblioteca de referência

#### AA - Absorção Atômica 🔲
- [ ] Quantificação de metais pesados
- [ ] Curva de calibração
- [ ] Limite de detecção (LD)
- [ ] Limite de quantificação (LQ)

### Gestão de Laboratório ✅ (v1.5.0)

#### Metodologia 5S ✅
- [x] Seiri (Utilização) - Checklist
- [x] Seiton (Organização) - Checklist
- [x] Seiso (Limpeza) - Checklist
- [x] Seiketsu (Padronização) - Checklist
- [x] Shitsuke (Disciplina) - Checklist
- [x] Score de auditoria por categoria
- [x] Histórico de auditorias
- [x] Score geral (%)

#### Equipamentos Analíticos ✅
- [x] Cadastro de equipamentos
- [x] TAG e identificação única
- [x] Cronograma de manutenção preventiva
- [x] Registro de calibrações
- [x] Qualificação IQ/OQ/PQ (datas)
- [x] Alertas de vencimento de calibração
- [x] Status (operacional, manutenção, calibração, fora de serviço)
- [x] Histórico de registros

#### Reagentes Químicos ✅
- [x] Controle de estoque
- [x] Registro de lote e validade
- [x] Número CAS
- [x] Classificação de perigo (Inflamável, Corrosivo, Tóxico, etc.)
- [x] Rastreabilidade
- [x] FISPQ (Ficha de Segurança)
- [x] Reagentes controlados (Exército/PF)
- [x] Alertas de validade (vencidos e próximos do vencimento)

### Documentação e Processos ✅ (v1.5.0)

#### POPs - Procedimentos Operacionais Padrão ✅
- [x] Editor de documentos estruturado
- [x] Código, título, versão
- [x] Área e departamento
- [x] Responsáveis (elaborador, revisor, aprovador)
- [x] Seções: Objetivo, Escopo, Responsabilidades, Definições, Procedimento, Referências
- [x] Controle de versões
- [x] Status (rascunho, revisão, aprovado, obsoleto)
- [x] Data efetiva e próxima revisão
- [x] Alertas de revisão vencida
- [x] Histórico de alterações

#### Controle de Mudanças ✅
- [x] Formulário de solicitação
- [x] Código automático (CM-YYYY-NNN)
- [x] Tipo (processo, documento, equipamento, sistema)
- [x] Prioridade (baixa, média, alta, crítica)
- [x] Avaliação de impacto (qualidade, segurança, regulatório, documentação, treinamento, validação)
- [x] Nível de risco
- [x] Workflow de status (pendente → análise → aprovado → implementado → encerrado)
- [x] Aprovadores
- [x] Histórico de alterações

### Gestão de Qualidade ✅ (v1.3.0)

#### Investigação de Desvios ✅
- [x] Registro de não-conformidades
- [x] Classificação (crítico, maior, menor)
- [x] Análise de causa raiz:
  - Diagrama de Ishikawa (6M)
  - 5 Porquês
- [x] CAPA (Ações Corretivas e Preventivas)
- [x] Prazo e responsável
- [x] Verificação de eficácia

#### OOS - Out of Specification ✅
- [x] **Fase 1: Investigação Laboratorial**
  - Checklist de erro de laboratório (8 itens)
  - Verificação de cálculos
  - Verificação de equipamento
  - Verificação de reagentes
- [x] **Fase 2: Investigação Completa**
  - Revisão do processo
  - Análise de tendência
  - Decisão sobre o lote (liberar/reprocessar/rejeitar)
- [x] CAPA integrado
- [x] Relatório de investigação

### Módulos Pendentes

#### Registros de Análise ✅ (v1.9.0)
- [x] Formulários eletrônicos
- [x] Assinatura eletrônica
- [x] Rastreabilidade completa
- [x] Anexo de dados brutos
- [x] Cálculos automáticos

#### Conformidade Regulatória ✅ (v1.8.0)
- [x] Checklist BPL (Boas Práticas de Laboratório)
- [x] Checklist BPF (Boas Práticas de Fabricação)
- [x] Preparação para auditorias
- [x] Registro de auditorias internas

### Análises por Tipo de Material ✅ (v1.6.0)

#### Matérias-Primas ✅
- [x] Cadastro de princípios ativos, excipientes e embalagens
- [x] Código automático por tipo (PA-, EX-, EM-)
- [x] Fornecedor e fabricante
- [x] Lote e número CAS
- [x] Data de fabricação e validade
- [x] Quantidade e unidade
- [x] Condição de armazenamento
- [x] Especificação/referência
- [x] Status (quarentena, aprovado, reprovado, liberado)
- [x] Ações rápidas de aprovação/reprovação
- [x] Alertas de validade
- [x] Fluxo de recebimento

#### Material de Embalagem ✅ (v2.0.0)
- [x] Testes físicos
  - Espessura
  - Resistência à tração
- [x] Compatibilidade

#### Produto Intermediário ✅ (v2.0.0)
- [x] Controle em processo
- [x] Parâmetros críticos

#### Produto Acabado ✅ (v2.0.0)
- [x] Especificações de liberação
- [x] Estudo de estabilidade
- [x] Certificado de análise

---

## 🔮 Melhorias Futuras

Com base em estudos sobre controle de qualidade farmacêutico:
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
| ✅ | UV/Vis (Beer-Lambert) | Baixa | Alto | **Pronto** |
| ✅ | Titulação | Baixa | Alto | **Pronto** |
| ✅ | HPLC/SST | Média | Alto | **Pronto** |
| ✅ | Água Purificada | Média | Alto | **Pronto** |
| ✅ | Validação RDC 166 | Média | Muito Alto | **Pronto** |
| ✅ | OOS Investigation | Média | Alto | **Pronto** |
| ✅ | Desvios/CAPA | Média | Alto | **Pronto** |
| ✅ | Gestão de Reagentes | Baixa | Médio | **Pronto** |
| ✅ | Equipamentos | Média | Médio | **Pronto** |
| ✅ | 5S | Baixa | Médio | **Pronto** |
| ✅ | POPs | Alta | Alto | **Pronto** |
| ✅ | Controle de Mudanças | Média | Alto | **Pronto** |
| ✅ | Matérias-Primas | Média | Alto | **Pronto** |
| ✅ | CG (Cromatografia Gasosa) | Média | Médio | **Pronto** |
| ✅ | FTIR | Alta | Médio | **Pronto** |
| ✅ | AA (Absorção Atômica) | Média | Médio | **Pronto** |
| ✅ | Conformidade Regulatória (BPL/BPF) | Média | Alto | **Pronto** |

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

### v1.7.0 (2026-02-22)
- Add: CG - Cromatografia Gasosa (solventes residuais ICH Q3C)
- Add: FTIR - Espectroscopia Infravermelho (identificação de grupos funcionais)
- Add: AA - Absorção Atômica (metais pesados, curva de calibração)
- Add: Limites ICH Q3C Classe 1/2/3 para solventes
- Add: 20+ grupos funcionais de referência para FTIR
- Add: Cálculo de LD/LQ por regressão para AA

### v1.8.0 (2026-02-22)
- Add: Conformidade Regulatória (BPL/BPF)
- Add: Checklist BPL - 25 itens (5 categorias)
- Add: Checklist BPF - 25 itens (5 categorias)
- Add: Registro de auditorias (internas, externas, regulatórias)
- Add: Classificação de achados (crítica, maior, menor, observação)
- Add: Score de conformidade por checklist

### v1.9.0 (2026-02-22)
- Add: Registros de Análise (formulários eletrônicos)
- Add: Templates de análise (MP, PA, Água, Estabilidade, Limpeza)
- Add: Campos dinâmicos com avaliação automática
- Add: Assinatura eletrônica (analista + revisor)
- Add: Dados brutos e cálculos
- Add: Histórico com busca e filtros
- Add: Rastreabilidade completa (hash de assinatura)

### v2.0.0 (2026-02-22)
- Add: Material de Embalagem (primária/secundária)
- Add: Testes físicos (espessura, tração, selagem, TPVA, permeabilidade O₂)
- Add: Estudos de compatibilidade embalagem-produto (ICH)
- Add: Produto Intermediário (IPC - controle em processo)
- Add: Parâmetros críticos por etapa (granulação, compressão, revestimento)
- Add: Produto Acabado (especificações de liberação)
- Add: Formas farmacêuticas: comprimido, cápsula, líquido, injetável
- Add: Estudos de estabilidade (ICH conditions)
- Add: Geração de Certificado de Análise (COA)
- **MVP COMPLETO** 🎉

### v1.6.0 (2026-02-22)
- Add: Matérias-Primas (princípios ativos, excipientes, embalagens)
- Add: Fluxo de recebimento e aprovação
- Add: Alertas de validade para materiais
- Add: Filtros por tipo e status

### v1.5.0 (2026-02-22)
- Add: Gestão de Equipamentos (cadastro, calibração, manutenção, IQ/OQ/PQ)
- Add: Metodologia 5S (auditoria com 25 itens, score por categoria)
- Add: Gestão de Reagentes (estoque, validade, CAS, FISPQ, controlados)
- Add: POPs - Procedimentos Operacionais Padrão
- Add: Controle de Mudanças (avaliação de impacto, workflow)
- Add: Seção 2. Preparação no menu
- Update: Sidebar com novos módulos

### v1.4.0 (2026-02-22)
- Add: OOS Investigation (Fase 1 e 2)
- Add: Desvios e CAPA (Ishikawa 6M, 5 Porquês)
- Add: Classificação de desvios (crítico, maior, menor)
- Add: Verificação de eficácia de CAPA

### v1.3.0 (2026-02-22)
- Add: Água Purificada (Farmacopeia Brasileira)
- Add: Validação RDC 166 (Linearidade, Precisão, Exatidão, LD/LQ)
- Add: Reorganização sidebar por tipo de análise
- Add: Seção 3.4 Qualidade no menu

### v1.2.0 (2026-02-22)
- Add: UV/Vis Spectrophotometry (Beer-Lambert)
- Add: Titulação Volumétrica (4 tipos)
- Add: HPLC com SST
- Add: Workflow-based folder structure
- Refactor: Sidebar com seções expansíveis
- Fix: Import paths após reorganização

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

*Documento atualizado em: 23/02/2026*
