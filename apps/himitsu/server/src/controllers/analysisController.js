const { validationResult } = require('express-validator');
const ChemicalAnalysis = require('../models/ChemicalAnalysis');

// Criar nova análise
const createAnalysis = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const analysis = new ChemicalAnalysis({
      ...req.body,
      responsibleAnalyst: req.user.name
    });

    await analysis.save();
    res.status(201).json({
      message: 'Análise criada com sucesso',
      analysis
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro interno do servidor', error: error.message });
  }
};

// Obter todas as análises
const getAllAnalyses = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      productName,
      startDate,
      endDate,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    let query = {};

    // Filtros
    if (status) query.status = status;
    if (productName) query.productName = { $regex: productName, $options: 'i' };
    if (startDate || endDate) {
      query.analysisDate = {};
      if (startDate) query.analysisDate.$gte = new Date(startDate);
      if (endDate) query.analysisDate.$lte = new Date(endDate);
    }

    const analyses = await ChemicalAnalysis.find(query)
      .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await ChemicalAnalysis.countDocuments(query);

    res.json({
      analyses,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro interno do servidor', error: error.message });
  }
};

// Obter análise por ID
const getAnalysisById = async (req, res) => {
  try {
    const analysis = await ChemicalAnalysis.findById(req.params.id);
    if (!analysis) {
      return res.status(404).json({ message: 'Análise não encontrada' });
    }

    res.json(analysis);
  } catch (error) {
    res.status(500).json({ message: 'Erro interno do servidor', error: error.message });
  }
};

// Atualizar análise
const updateAnalysis = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const analysis = await ChemicalAnalysis.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!analysis) {
      return res.status(404).json({ message: 'Análise não encontrada' });
    }

    res.json({
      message: 'Análise atualizada com sucesso',
      analysis
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro interno do servidor', error: error.message });
  }
};

// Detectar anomalias na análise
const detectAnomalies = async (req, res) => {
  try {
    const analysis = await ChemicalAnalysis.findById(req.params.id);
    if (!analysis) {
      return res.status(404).json({ message: 'Análise não encontrada' });
    }

    const anomalies = [];

    // Detecção simples baseada em desvios dos padrões
    Object.keys(analysis.parameters).forEach(parameter => {
      const param = analysis.parameters[parameter];
      if (param.value && param.standard) {
        const deviation = Math.abs(param.value - param.standard);
        const relativeDeviation = (deviation / param.standard) * 100;

        let severity = 'low';
        if (relativeDeviation > 20) severity = 'critical';
        else if (relativeDeviation > 10) severity = 'high';
        else if (relativeDeviation > 5) severity = 'medium';

        if (relativeDeviation > 5) {
          anomalies.push({
            parameter,
            deviation: relativeDeviation,
            severity,
            description: `Desvio de ${relativeDeviation.toFixed(2)}% acima do padrão`
          });
        }
      }
    });

    // Atualizar análise com anomalias detectadas
    analysis.anomalies = anomalies;
    if (anomalies.length > 0) {
      analysis.status = anomalies.some(a => a.severity === 'critical') ? 'rejected' : 'need_review';
    } else {
      analysis.status = 'approved';
    }

    await analysis.save();

    res.json({
      message: 'Anomalias detectadas',
      anomalies,
      analysis
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro interno do servidor', error: error.message });
  }
};

// Estatísticas gerais
getStatistics = async (req, res) => {
  try {
    const stats = await ChemicalAnalysis.aggregate([
      {
        $group: {
          _id: null,
          totalAnalyses: { $sum: 1 },
          approved: {
            $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] }
          },
          rejected: {
            $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
          },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          needReview: {
            $sum: { $cond: [{ $eq: ['$status', 'need_review'] }, 1, 0] }
          }
        }
      }
    ]);

    const productStats = await ChemicalAnalysis.aggregate([
      {
        $group: {
          _id: '$productName',
          count: { $sum: 1 },
          avgPH: { $avg: '$parameters.pH.value' },
          avgPurity: { $avg: '$parameters.purity.value' }
        }
      }
    ]);

    res.json({
      overall: stats[0] || {},
      products: productStats
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro interno do servidor', error: error.message });
  }
};

module.exports = {
  createAnalysis,
  getAllAnalyses,
  getAnalysisById,
  updateAnalysis,
  detectAnomalies,
  getStatistics
};