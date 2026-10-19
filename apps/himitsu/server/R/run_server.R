# =============================================================================
# Himitsu - Script de Inicialização do Servidor R/Plumber
# =============================================================================

# Instalar pacotes necessários se não estiverem instalados
install_if_missing <- function(packages) {
  for (pkg in packages) {
    if (!requireNamespace(pkg, quietly = TRUE)) {
      install.packages(pkg, repos = "https://cloud.r-project.org/")
    }
  }
}

# Lista de pacotes necessários
required_packages <- c(
  # API
  "plumber",
  "jsonlite",
  
  # Manipulação de dados
  "dplyr",
  "tidyr",
  "readr",
  "readxl",
  
  # Estatística
  # psych, moments, outliers são opcionais - funções implementadas manualmente
  
  # Visualização (opcional)
  "ggplot2"
)

cat("Verificando pacotes necessários...\n")
install_if_missing(required_packages)

# Carregar plumber
library(plumber)

# Configurações
PORT <- as.integer(Sys.getenv("PORT", "5000"))
HOST <- Sys.getenv("HOST", "127.0.0.1")

# Caminho para a API
api_path <- file.path(getwd(), "plumber_api.R")

if (!file.exists(api_path)) {
  stop("Arquivo plumber_api.R não encontrado em: ", api_path)
}

cat("\n")
cat("==========================================\n")
cat("   Himitsu - API de Análise Química\n")
cat("==========================================\n")
cat("\n")
cat(sprintf("Iniciando servidor na porta %d...\n", PORT))
cat(sprintf("API disponível em: http://localhost:%d\n", PORT))
cat(sprintf("Health check: http://localhost:%d/health\n", PORT))
cat("\n")
cat("Endpoints disponíveis:\n")
cat("  POST /api/data/upload        - Upload de dados\n")
cat("  POST /api/data/parse         - Parse de dados JSON\n")
cat("  POST /api/analysis/dixon     - Teste de Dixon\n")
cat("  POST /api/analysis/descriptive - Estatística descritiva\n")
cat("  POST /api/analysis/svd/concentration - SVD concentração\n")
cat("  POST /api/analysis/svd/purity - SVD pureza\n")
cat("  POST /api/analysis/pca       - Análise PCA\n")
cat("  POST /api/report/generate    - Gerar relatório\n")
cat("\n")
cat("Pressione Ctrl+C para encerrar.\n")
cat("==========================================\n")

# Criar e iniciar a API
pr <- plumber::plumb(api_path)
pr$run(host = HOST, port = PORT, swagger = TRUE)
