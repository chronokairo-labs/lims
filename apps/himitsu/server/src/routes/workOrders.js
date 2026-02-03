const express = require('express');
const router = express.Router();
const workOrderController = require('../controllers/workOrderController');
const auth = require('../middleware/auth');

// Aplicar autenticação em todas as rotas
router.use(auth);

// GET todas as ordens de trabalho com filtros
router.get('/', workOrderController.getWorkOrders);

// GET estatísticas de ordens de trabalho
router.get('/statistics', workOrderController.getStatistics);

// GET uma ordem de trabalho por ID
router.get('/:id', workOrderController.getWorkOrderById);

// POST criar uma nova ordem de trabalho
router.post('/', workOrderController.createWorkOrder);

// PUT atualizar uma ordem de trabalho
router.put('/:id', workOrderController.updateWorkOrder);

// DELETE deletar uma ordem de trabalho
router.delete('/:id', workOrderController.deleteWorkOrder);

module.exports = router;
