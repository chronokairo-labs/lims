const { body } = require('express-validator');

// Validações para autenticação
const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Nome é obrigatório')
    .isLength({ min: 2 })
    .withMessage('Nome deve ter pelo menos 2 caracteres'),

  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email inválido'),

  body('password')
    .isLength({ min: 6 })
    .withMessage('Senha deve ter pelo menos 6 caracteres'),

  body('role')
    .optional()
    .isIn(['admin', 'analyst', 'viewer'])
    .withMessage('Role inválida'),

  body('department')
    .optional()
    .isIn(['quality', 'production', 'research', 'administration'])
    .withMessage('Departamento inválido')
];

const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email inválido'),

  body('password')
    .notEmpty()
    .withMessage('Senha é obrigatória')
];

// Validações para análises químicas
const analysisValidation = [
  body('batchNumber')
    .notEmpty()
    .trim()
    .withMessage('Número do lote é obrigatório'),

  body('productName')
    .notEmpty()
    .trim()
    .withMessage('Nome do produto é obrigatório'),

  body('analysisDate')
    .optional()
    .isISO8601()
    .withMessage('Data da análise deve ser uma data válida'),

  body('parameters.pH.value')
    .optional()
    .isNumeric()
    .withMessage('pH deve ser um número'),

  body('parameters.purity.value')
    .optional()
    .isNumeric()
    .withMessage('Pureza deve ser um número')
];

// Validações para usuários
const createUserValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Nome é obrigatório')
    .isLength({ min: 2 })
    .withMessage('Nome deve ter pelo menos 2 caracteres'),

  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email inválido'),

  body('password')
    .isLength({ min: 6 })
    .withMessage('Senha deve ter pelo menos 6 caracteres'),

  body('role')
    .optional()
    .isIn(['admin', 'analyst', 'viewer'])
    .withMessage('Role deve ser admin, analyst ou viewer'),

  body('department')
    .optional()
    .isIn(['quality', 'production', 'research', 'administration'])
    .withMessage('Departamento deve ser quality, production, research ou administration')
];

const updateUserValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Nome deve ter pelo menos 2 caracteres'),

  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Email inválido'),

  body('password')
    .optional()
    .isLength({ min: 6 })
    .withMessage('Senha deve ter pelo menos 6 caracteres'),

  body('role')
    .optional()
    .isIn(['admin', 'analyst', 'viewer'])
    .withMessage('Role deve ser admin, analyst ou viewer'),

  body('department')
    .optional()
    .isIn(['quality', 'production', 'research', 'administration'])
    .withMessage('Departamento deve ser quality, production, research ou administration'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('Status ativo deve ser verdadeiro ou falso')
];

module.exports = {
  registerValidation,
  loginValidation,
  analysisValidation,
  createUserValidation,
  updateUserValidation
};