const mongoose = require('mongoose');

const workOrderSchema = new mongoose.Schema({
    workOrderNumber: {
        type: String,
        required: true,
        unique: true
    },
    productName: {
        type: String,
        required: true
    },
    batchNumber: {
        type: String,
        required: true
    },
    description: String,
    status: {
        type: String,
        enum: ['Pendente', 'Em Progresso', 'Concluído', 'Cancelado'],
        default: 'Pendente'
    },
    priority: {
        type: String,
        enum: ['Baixa', 'Média', 'Alta', 'Crítica'],
        default: 'Média'
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    startDate: Date,
    dueDate: Date,
    completionDate: Date,
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    estimatedHours: Number,
    actualHours: Number,
    notes: String,
    attachments: [String],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Atualizar updatedAt antes de salvar
workOrderSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('WorkOrder', workOrderSchema);
