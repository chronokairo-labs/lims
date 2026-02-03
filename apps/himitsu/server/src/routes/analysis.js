const express = require('express');
const {
  createAnalysis,
  getAllAnalyses,
  getAnalysisById,
  updateAnalysis,
  detectAnomalies,
  getStatistics
} = require('../controllers/analysisController');
const { analysisValidation } = require('../middleware/validation');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// Todas as rotas requerem autenticação
router.use(authenticateToken);

// Rotas de análise
router.post('/', authorize('admin', 'analyst'), analysisValidation, createAnalysis);
router.get('/', getAllAnalyses);
router.get('/statistics', getStatistics);
router.get('/:id', getAnalysisById);
router.put('/:id', authorize('admin', 'analyst'), analysisValidation, updateAnalysis);
router.post('/:id/detect-anomalies', authorize('admin', 'analyst'), detectAnomalies);

module.exports = router;