# =============================================================================
# Himitsu - API de Análise de Amostragem Química
# Backend R/Plumber para processamento estatístico
# =============================================================================

library(plumber)
library(jsonlite)

# Carregar funções de análise
source("analysis_functions.R")

#* @apiTitle Himitsu - API de Análise Química
#* @apiDescription Sistema para análise estatística de dados de amostragem química
#* @apiVersion 1.0.0

# =============================================================================
# CORS - Permitir requisições do frontend React
# =============================================================================

#* @filter cors
cors <- function(req, res) {
  # Allowlist de origens via ambiente (separadas por vírgula); padrão local.
  allowed_origins <- strsplit(
    Sys.getenv("ANKI_ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"),
    ","
  )[[1]]
  origin <- req$HTTP_ORIGIN
  if (!is.null(origin) && origin %in% allowed_origins) {
    res$setHeader("Access-Control-Allow-Origin", origin)
    res$setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
    res$setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization")
    res$setHeader("Vary", "Origin")
  }
  
  if (req$REQUEST_METHOD == "OPTIONS") {
    res$status <- 200
    return(list())
  }
  
  plumber::forward()
}

# =============================================================================
# HEALTH CHECK
# =============================================================================

#* Health check endpoint
#* @get /health
function() {
  list(
    status = "ok",
    message = "Himitsu API funcionando",
    timestamp = Sys.time(),
    version = "1.0.0"
  )
}

# =============================================================================
# UPLOAD DE DADOS
# =============================================================================

#* Upload e validação de dados de amostras
#* @post /api/data/upload
#* @param file:file Arquivo CSV ou Excel com dados
#* @serializer json
function(req) {
  tryCatch({
    # Parse multipart form data
    if (!is.null(req$body)) {
      data <- parse_uploaded_file(req$body)
      
      # Validar estrutura dos dados
      validation <- validate_sample_data(data)
      
      if (validation$valid) {
        list(
          success = TRUE,
          message = "Dados carregados com sucesso",
          rows = nrow(data),
          columns = names(data),
          preview = head(data, 5),
          data = data
        )
      } else {
        list(
          success = FALSE,
          message = "Erro na validação dos dados",
          errors = validation$errors
        )
      }
    } else {
      list(success = FALSE, message = "Nenhum arquivo enviado")
    }
  }, error = function(e) {
    list(success = FALSE, message = paste("Erro:", e$message))
  })
}

#* Parse dados enviados como JSON
#* @post /api/data/parse
#* @serializer json
function(req) {
  tryCatch({
    body <- req$body
    
    if (!is.null(body$data)) {
      data <- as.data.frame(body$data)
      
      list(
        success = TRUE,
        message = "Dados parseados com sucesso",
        rows = nrow(data),
        columns = names(data),
        data = data
      )
    } else {
      list(success = FALSE, message = "Nenhum dado fornecido")
    }
  }, error = function(e) {
    list(success = FALSE, message = paste("Erro:", e$message))
  })
}

# =============================================================================
# TESTE DE DIXON
# =============================================================================

#* Executar teste de Dixon para detecção de outliers
#* @post /api/analysis/dixon
#* @serializer json
function(req) {
  tryCatch({
    body <- req$body
    
    # Extrair parâmetros
    values <- as.numeric(body$values)
    confidence <- ifelse(is.null(body$confidence), 0.95, as.numeric(body$confidence))
    
    if (length(values) < 3) {
      return(list(
        success = FALSE,
        message = "O teste de Dixon requer pelo menos 3 valores"
      ))
    }
    
    if (length(values) > 30) {
      return(list(
        success = FALSE,
        message = "O teste de Dixon é recomendado para conjuntos de até 30 valores"
      ))
    }
    
    # Executar teste
    result <- dixon_test(values, confidence)
    
    list(
      success = TRUE,
      message = "Teste de Dixon executado com sucesso",
      result = result
    )
  }, error = function(e) {
    list(success = FALSE, message = paste("Erro:", e$message))
  })
}

# =============================================================================
# ESTATÍSTICA DESCRITIVA
# =============================================================================

#* Calcular estatísticas descritivas completas
#* @post /api/analysis/descriptive
#* @serializer json
function(req) {
  tryCatch({
    body <- req$body
    values <- as.numeric(body$values)
    
    if (length(values) < 2) {
      return(list(
        success = FALSE,
        message = "São necessários pelo menos 2 valores para estatística descritiva"
      ))
    }
    
    # Remover NA se houver
    values <- values[!is.na(values)]
    
    # Calcular estatísticas
    stats <- descriptive_statistics(values)
    
    list(
      success = TRUE,
      message = "Estatísticas calculadas com sucesso",
      statistics = stats
    )
  }, error = function(e) {
    list(success = FALSE, message = paste("Erro:", e$message))
  })
}

# =============================================================================
# SVD - CONCENTRAÇÃO
# =============================================================================

#* Executar análise SVD para dados de concentração
#* @post /api/analysis/svd/concentration
#* @serializer json
function(req) {
  tryCatch({
    body <- req$body
    
    # Espera uma matriz (amostras x analitos)
    data_matrix <- as.matrix(body$matrix)
    normalize <- ifelse(is.null(body$normalize), TRUE, body$normalize)
    
    if (nrow(data_matrix) < 2 || ncol(data_matrix) < 2) {
      return(list(
        success = FALSE,
        message = "A matriz deve ter pelo menos 2 linhas e 2 colunas"
      ))
    }
    
    # Executar SVD
    result <- svd_concentration(data_matrix, normalize)
    
    list(
      success = TRUE,
      message = "Análise SVD de concentração executada com sucesso",
      result = result
    )
  }, error = function(e) {
    list(success = FALSE, message = paste("Erro:", e$message))
  })
}

# =============================================================================
# SVD - PUREZA
# =============================================================================

#* Executar análise SVD para dados de pureza
#* @post /api/analysis/svd/purity
#* @serializer json
function(req) {
  tryCatch({
    body <- req$body
    
    # Espera uma matriz (amostras x impurezas)
    data_matrix <- as.matrix(body$matrix)
    normalize <- ifelse(is.null(body$normalize), TRUE, body$normalize)
    
    if (nrow(data_matrix) < 2 || ncol(data_matrix) < 2) {
      return(list(
        success = FALSE,
        message = "A matriz deve ter pelo menos 2 linhas e 2 colunas"
      ))
    }
    
    # Executar SVD
    result <- svd_purity(data_matrix, normalize)
    
    list(
      success = TRUE,
      message = "Análise SVD de pureza executada com sucesso",
      result = result
    )
  }, error = function(e) {
    list(success = FALSE, message = paste("Erro:", e$message))
  })
}

# =============================================================================
# PCA - ANÁLISE DE COMPONENTES PRINCIPAIS
# =============================================================================

#* Executar análise PCA
#* @post /api/analysis/pca
#* @serializer json
function(req) {
  tryCatch({
    body <- req$body
    
    # Espera uma matriz (amostras x variáveis)
    data_matrix <- as.matrix(body$matrix)
    n_components <- ifelse(is.null(body$n_components), NULL, as.integer(body$n_components))
    scale <- ifelse(is.null(body$scale), TRUE, body$scale)
    
    if (nrow(data_matrix) < 3 || ncol(data_matrix) < 2) {
      return(list(
        success = FALSE,
        message = "A matriz deve ter pelo menos 3 amostras e 2 variáveis"
      ))
    }
    
    # Executar PCA
    result <- pca_analysis(data_matrix, n_components, scale)
    
    list(
      success = TRUE,
      message = "Análise PCA executada com sucesso",
      result = result
    )
  }, error = function(e) {
    list(success = FALSE, message = paste("Erro:", e$message))
  })
}

# =============================================================================
# GERAÇÃO DE RELATÓRIOS
# =============================================================================

#* Gerar relatório completo de análises
#* @post /api/report/generate
#* @serializer json
function(req) {
  tryCatch({
    body <- req$body
    
    report <- generate_report(
      data = body$data,
      analyses = body$analyses,
      title = body$title,
      author = body$author
    )
    
    list(
      success = TRUE,
      message = "Relatório gerado com sucesso",
      report = report
    )
  }, error = function(e) {
    list(success = FALSE, message = paste("Erro:", e$message))
  })
}
