# =============================================================================
# Himitsu - Funções de Análise Estatística
# =============================================================================

# =============================================================================
# UTILIDADES DE DADOS
# =============================================================================

#' Parse arquivo enviado (CSV ou Excel)
parse_uploaded_file <- function(body) {
  # Detectar tipo de arquivo e processar
  if (!is.null(body$file)) {
    file_content <- body$file
    
    # Tentar ler como CSV
    tryCatch({
      data <- read.csv(text = rawToChar(file_content), stringsAsFactors = FALSE)
      return(data)
    }, error = function(e) {
      # Se falhar, tentar como Excel usando readxl
      temp_file <- tempfile(fileext = ".xlsx")
      writeBin(file_content, temp_file)
      data <- readxl::read_excel(temp_file)
      unlink(temp_file)
      return(as.data.frame(data))
    })
  }
  
  # Se dados vierem como JSON
  if (!is.null(body$data)) {
    return(as.data.frame(body$data))
  }
  
  stop("Formato de dados não reconhecido")
}

#' Validar estrutura dos dados de amostra
validate_sample_data <- function(data) {
  errors <- c()
  
  # Verificar se é um data.frame
  if (!is.data.frame(data)) {
    return(list(valid = FALSE, errors = "Dados devem ser uma tabela"))
  }
  
  # Verificar se tem pelo menos uma coluna numérica
  numeric_cols <- sapply(data, is.numeric)
  if (!any(numeric_cols)) {
    errors <- c(errors, "Dados devem conter pelo menos uma coluna numérica")
  }
  
  # Verificar se tem pelo menos 2 linhas
  if (nrow(data) < 2) {
    errors <- c(errors, "Dados devem conter pelo menos 2 registros")
  }
  
  if (length(errors) == 0) {
    return(list(valid = TRUE, errors = NULL))
  } else {
    return(list(valid = FALSE, errors = errors))
  }
}

# =============================================================================
# TESTE DE DIXON
# =============================================================================

#' Valores críticos Q de Dixon para diferentes tamanhos de amostra
#' @param n Tamanho da amostra
#' @param confidence Nível de confiança (0.90, 0.95 ou 0.99)
get_dixon_critical <- function(n, confidence = 0.95) {
  # Tabela de valores críticos Q de Dixon
  # Fonte: Dixon, W.J. (1953)
  
  critical_values <- list(
    "0.90" = c(
      "3" = 0.886, "4" = 0.679, "5" = 0.557, "6" = 0.482, "7" = 0.434,
      "8" = 0.399, "9" = 0.370, "10" = 0.349, "11" = 0.332, "12" = 0.318,
      "13" = 0.305, "14" = 0.294, "15" = 0.285, "16" = 0.277, "17" = 0.269,
      "18" = 0.263, "19" = 0.258, "20" = 0.252, "21" = 0.247, "22" = 0.242,
      "23" = 0.238, "24" = 0.234, "25" = 0.230, "26" = 0.226, "27" = 0.223,
      "28" = 0.220, "29" = 0.217, "30" = 0.214
    ),
    "0.95" = c(
      "3" = 0.941, "4" = 0.765, "5" = 0.642, "6" = 0.560, "7" = 0.507,
      "8" = 0.468, "9" = 0.437, "10" = 0.412, "11" = 0.392, "12" = 0.376,
      "13" = 0.361, "14" = 0.349, "15" = 0.338, "16" = 0.329, "17" = 0.320,
      "18" = 0.313, "19" = 0.306, "20" = 0.300, "21" = 0.295, "22" = 0.290,
      "23" = 0.285, "24" = 0.281, "25" = 0.277, "26" = 0.273, "27" = 0.269,
      "28" = 0.266, "29" = 0.263, "30" = 0.260
    ),
    "0.99" = c(
      "3" = 0.976, "4" = 0.846, "5" = 0.729, "6" = 0.644, "7" = 0.586,
      "8" = 0.543, "9" = 0.510, "10" = 0.483, "11" = 0.460, "12" = 0.441,
      "13" = 0.425, "14" = 0.411, "15" = 0.399, "16" = 0.388, "17" = 0.379,
      "18" = 0.371, "19" = 0.363, "20" = 0.356, "21" = 0.350, "22" = 0.344,
      "23" = 0.338, "24" = 0.333, "25" = 0.329, "26" = 0.324, "27" = 0.320,
      "28" = 0.316, "29" = 0.312, "30" = 0.309
    )
  )
  
  conf_key <- as.character(confidence)
  n_key <- as.character(n)
  
  if (conf_key %in% names(critical_values) && n_key %in% names(critical_values[[conf_key]])) {
    return(critical_values[[conf_key]][[n_key]])
  }
  
  # Interpolação para valores não tabelados
  return(NA)
}

#' Teste de Dixon para detecção de outliers
#' @param values Vetor numérico de valores
#' @param confidence Nível de confiança (0.90, 0.95 ou 0.99)
dixon_test <- function(values, confidence = 0.95) {
  n <- length(values)
  sorted_values <- sort(values)
  
  # Calcular Q para valor mínimo (Q_min)
  range_total <- sorted_values[n] - sorted_values[1]
  
  if (range_total == 0) {
    return(list(
      n = n,
      confidence = confidence,
      sorted_values = sorted_values,
      outliers_detected = FALSE,
      message = "Todos os valores são iguais - não há outliers"
    ))
  }
  
  # Q para extremo inferior
  Q_min <- (sorted_values[2] - sorted_values[1]) / range_total
  
  # Q para extremo superior
  Q_max <- (sorted_values[n] - sorted_values[n-1]) / range_total
  
  # Obter valor crítico
  Q_critical <- get_dixon_critical(n, confidence)
  
  # Determinar outliers
  outliers <- list()
  min_is_outlier <- Q_min > Q_critical
  max_is_outlier <- Q_max > Q_critical
  
  if (min_is_outlier) {
    outliers$minimum <- list(
      value = sorted_values[1],
      Q_calculated = round(Q_min, 4),
      Q_critical = Q_critical,
      position = "mínimo"
    )
  }
  
  if (max_is_outlier) {
    outliers$maximum <- list(
      value = sorted_values[n],
      Q_calculated = round(Q_max, 4),
      Q_critical = Q_critical,
      position = "máximo"
    )
  }
  
  # Valores limpos (sem outliers)
  clean_values <- sorted_values
  if (min_is_outlier) clean_values <- clean_values[-1]
  if (max_is_outlier) clean_values <- clean_values[-length(clean_values)]
  
  list(
    n = n,
    confidence = confidence,
    confidence_percent = paste0(confidence * 100, "%"),
    sorted_values = sorted_values,
    Q_min = round(Q_min, 4),
    Q_max = round(Q_max, 4),
    Q_critical = Q_critical,
    min_is_outlier = min_is_outlier,
    max_is_outlier = max_is_outlier,
    outliers_detected = min_is_outlier || max_is_outlier,
    outliers = outliers,
    clean_values = clean_values,
    outlier_count = sum(min_is_outlier, max_is_outlier)
  )
}

# =============================================================================
# ESTATÍSTICA DESCRITIVA
# =============================================================================

#' Calcular estatísticas descritivas completas
#' @param values Vetor numérico de valores
descriptive_statistics <- function(values) {
  n <- length(values)
  
  # Tendência central
  mean_val <- mean(values)
  median_val <- median(values)
  
  # Moda (valor mais frequente)
  get_mode <- function(x) {
    ux <- unique(x)
    tab <- tabulate(match(x, ux))
    if (max(tab) == 1) return(NA)  # Sem moda se todos únicos
    ux[which.max(tab)]
  }
  mode_val <- get_mode(values)
  
  # Dispersão
  sd_val <- sd(values)
  var_val <- var(values)
  cv <- (sd_val / mean_val) * 100  # Coeficiente de variação %
  range_val <- max(values) - min(values)
  
  # Quartis
  quartiles <- quantile(values, probs = c(0.25, 0.5, 0.75))
  iqr <- as.numeric(quartiles[3] - quartiles[1])
  
  # Distribuição
  # Assimetria (skewness)
  skewness <- (sum((values - mean_val)^3) / n) / (sd_val^3)
  
  # Curtose
  kurtosis <- (sum((values - mean_val)^4) / n) / (sd_val^4) - 3
  
  # Erro padrão
  se <- sd_val / sqrt(n)
  
  # Intervalo de confiança 95%
  ci_95 <- c(
    lower = mean_val - 1.96 * se,
    upper = mean_val + 1.96 * se
  )
  
  list(
    n = n,
    central_tendency = list(
      mean = round(mean_val, 6),
      median = round(median_val, 6),
      mode = if (is.na(mode_val)) NULL else round(mode_val, 6)
    ),
    dispersion = list(
      standard_deviation = round(sd_val, 6),
      variance = round(var_val, 6),
      coefficient_of_variation = round(cv, 2),
      range = round(range_val, 6),
      iqr = round(iqr, 6),
      standard_error = round(se, 6)
    ),
    distribution = list(
      minimum = round(min(values), 6),
      maximum = round(max(values), 6),
      Q1 = round(as.numeric(quartiles[1]), 6),
      Q2 = round(as.numeric(quartiles[2]), 6),
      Q3 = round(as.numeric(quartiles[3]), 6),
      skewness = round(skewness, 4),
      kurtosis = round(kurtosis, 4)
    ),
    confidence_interval_95 = list(
      lower = round(ci_95["lower"], 6),
      upper = round(ci_95["upper"], 6)
    ),
    values = values
  )
}

# =============================================================================
# SVD - DECOMPOSIÇÃO EM VALORES SINGULARES
# =============================================================================

#' Análise SVD para dados de concentração
#' @param data_matrix Matriz numérica (amostras x analitos)
#' @param normalize Se TRUE, normaliza os dados antes do SVD
svd_concentration <- function(data_matrix, normalize = TRUE) {
  # Normalizar/padronizar se solicitado
  if (normalize) {
    data_matrix <- scale(data_matrix)
  }
  
  # Executar SVD
  svd_result <- svd(data_matrix)
  
  # Calcular variância explicada
  singular_values <- svd_result$d
  variance_explained <- (singular_values^2) / sum(singular_values^2)
  cumulative_variance <- cumsum(variance_explained)
  
  # Número de componentes para explicar 95% da variância
  n_components_95 <- which(cumulative_variance >= 0.95)[1]
  
  # Scores (projeção das amostras)
  scores <- svd_result$u %*% diag(svd_result$d)
  
  # Loadings (contribuição das variáveis)
  loadings <- svd_result$v
  
  list(
    singular_values = round(singular_values, 6),
    variance_explained = round(variance_explained * 100, 2),
    cumulative_variance = round(cumulative_variance * 100, 2),
    n_components_95_variance = n_components_95,
    U = round(svd_result$u, 6),
    D = round(diag(svd_result$d), 6),
    V = round(svd_result$v, 6),
    scores = round(scores, 6),
    loadings = round(loadings, 6),
    dimension_reduction = list(
      original_dimensions = ncol(data_matrix),
      recommended_dimensions = n_components_95,
      reduction_percentage = round((1 - n_components_95/ncol(data_matrix)) * 100, 2)
    )
  )
}

#' Análise SVD para dados de pureza/impurezas
#' @param data_matrix Matriz numérica (amostras x impurezas)
#' @param normalize Se TRUE, normaliza os dados antes do SVD
svd_purity <- function(data_matrix, normalize = TRUE) {
  # Aplicar SVD base
  result <- svd_concentration(data_matrix, normalize)
  
  # Adicionar análises específicas de pureza
  
  # Identificar impurezas mais significativas
  loadings <- result$loadings
  
  # Contribuição de cada impureza para PC1
  impurity_importance <- abs(loadings[, 1])
  impurity_ranking <- order(impurity_importance, decreasing = TRUE)
  
  # Detectar amostras anômalas baseado nos scores
  scores <- result$scores
  
  # Usando distância de Mahalanobis simplificada (distância ao centróide)
  centroid <- colMeans(scores[, 1:min(2, ncol(scores))])
  distances <- apply(scores[, 1:min(2, ncol(scores))], 1, function(x) {
    sqrt(sum((x - centroid)^2))
  })
  
  # Threshold para anomalia (3 desvios padrão)
  threshold <- mean(distances) + 3 * sd(distances)
  anomalous_samples <- which(distances > threshold)
  
  result$purity_analysis <- list(
    impurity_importance = round(impurity_importance, 4),
    impurity_ranking = impurity_ranking,
    sample_distances = round(distances, 4),
    anomaly_threshold = round(threshold, 4),
    anomalous_samples = if (length(anomalous_samples) == 0) NULL else anomalous_samples
  )
  
  result
}

# =============================================================================
# PCA - ANÁLISE DE COMPONENTES PRINCIPAIS
# =============================================================================

#' Executar análise PCA
#' @param data_matrix Matriz numérica (amostras x variáveis)
#' @param n_components Número de componentes a reter (NULL = todos)
#' @param scale Se TRUE, escala os dados
pca_analysis <- function(data_matrix, n_components = NULL, scale = TRUE) {
  # Executar PCA
  pca_result <- prcomp(data_matrix, center = TRUE, scale. = scale)
  
  # Variância explicada
  variance <- pca_result$sdev^2
  variance_explained <- variance / sum(variance)
  cumulative_variance <- cumsum(variance_explained)
  
  # Determinar número de componentes
  if (is.null(n_components)) {
    n_components <- min(nrow(data_matrix) - 1, ncol(data_matrix))
  }
  
  # Componentes para 95% da variância
  n_components_95 <- which(cumulative_variance >= 0.95)[1]
  
  # Scores (coordenadas das amostras nos PCs)
  scores <- pca_result$x[, 1:n_components, drop = FALSE]
  
  # Loadings (peso das variáveis em cada PC)
  loadings <- pca_result$rotation[, 1:n_components, drop = FALSE]
  
  # Contribuição das variáveis para cada PC
  contributions <- loadings^2
  contributions <- apply(contributions, 2, function(x) x / sum(x) * 100)
  
  # Qualidade de representação (cos2)
  cos2 <- loadings^2
  
  list(
    summary = list(
      n_samples = nrow(data_matrix),
      n_variables = ncol(data_matrix),
      n_components = n_components,
      n_components_95_variance = n_components_95
    ),
    eigenvalues = round(variance[1:n_components], 6),
    variance_explained = round(variance_explained[1:n_components] * 100, 2),
    cumulative_variance = round(cumulative_variance[1:n_components] * 100, 2),
    scores = round(scores, 6),
    loadings = round(loadings, 6),
    contributions = round(contributions, 2),
    cos2 = round(cos2, 4),
    center = round(pca_result$center, 6),
    scale = if (scale) round(pca_result$scale, 6) else NULL,
    scree_plot_data = list(
      component = 1:length(variance_explained),
      variance = round(variance_explained * 100, 2),
      cumulative = round(cumulative_variance * 100, 2)
    )
  )
}

# =============================================================================
# GERAÇÃO DE RELATÓRIOS
# =============================================================================

#' Gerar relatório de análises
#' @param data Dados analisados
#' @param analyses Lista de análises realizadas
#' @param title Título do relatório
#' @param author Autor do relatório
generate_report <- function(data = NULL, analyses = NULL, title = "Relatório de Análise", author = "Sistema Himitsu") {
  
  report <- list(
    title = title,
    author = author,
    generated_at = format(Sys.time(), "%Y-%m-%d %H:%M:%S"),
    sections = list()
  )
  
  # Sumário executivo
  report$sections$executive_summary <- list(
    title = "Sumário Executivo",
    content = list(
      total_samples = if (!is.null(data)) nrow(as.data.frame(data)) else 0,
      analyses_performed = if (!is.null(analyses)) names(analyses) else character(0)
    )
  )
  
  # Adicionar seções de análise
  if (!is.null(analyses)) {
    if (!is.null(analyses$dixon)) {
      report$sections$dixon <- list(
        title = "Teste de Dixon - Detecção de Outliers",
        result = analyses$dixon
      )
    }
    
    if (!is.null(analyses$descriptive)) {
      report$sections$descriptive <- list(
        title = "Estatística Descritiva",
        result = analyses$descriptive
      )
    }
    
    if (!is.null(analyses$svd_concentration)) {
      report$sections$svd_concentration <- list(
        title = "SVD - Análise de Concentração",
        result = analyses$svd_concentration
      )
    }
    
    if (!is.null(analyses$svd_purity)) {
      report$sections$svd_purity <- list(
        title = "SVD - Análise de Pureza",
        result = analyses$svd_purity
      )
    }
    
    if (!is.null(analyses$pca)) {
      report$sections$pca <- list(
        title = "Análise de Componentes Principais (PCA)",
        result = analyses$pca
      )
    }
  }
  
  report
}
