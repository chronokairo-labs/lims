const mongoose = require('mongoose');

const chemicalAnalysisSchema = new mongoose.Schema({
  // Informações básicas
  batchNumber: {
    type: String,
    required: true,
    trim: true
  },
  productName: {
    type: String,
    required: true,
    trim: true
  },
  analysisDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  responsibleAnalyst: {
    type: String,
    required: true,
    trim: true
  },

  // Parâmetros químicos
  parameters: {
    pH: {
      value: Number,
      unit: { type: String, default: "" },
      standard: Number,
      deviation: Number
    },
    purity: {
      value: Number,
      unit: { type: String, default: "%" },
      standard: Number,
      deviation: Number
    },
    concentration: {
      value: Number,
      unit: { type: String, default: "mg/mL" },
      standard: Number,
      deviation: Number
    },
    viscosity: {
      value: Number,
      unit: { type: String, default: "cP" },
      standard: Number,
      deviation: Number
    },
    density: {
      value: Number,
      unit: { type: String, default: "g/mL" },
      standard: Number,
      deviation: Number
    }
  },

  // Status da análise
  status: {
    type: String,
    enum: ['approved', 'pending', 'rejected', 'need_review'],
    default: 'pending'
  },

  // Detecção de anomalias
  anomalies: [{
    parameter: String,
    deviation: Number,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    description: String
  }],

  // Metadados
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Middleware para atualizar updatedAt
chemicalAnalysisSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('ChemicalAnalysis', chemicalAnalysisSchema);