const WorkOrder = require('../models/WorkOrder');

// Obter todas as ordens de trabalho com filtros
exports.getWorkOrders = async (req, res) => {
    try {
        const { search, status, priority, dateFrom, dateTo, page = 1, limit = 10 } = req.query;

        let query = {};

        if (search) {
            query.$or = [
                { workOrderNumber: { $regex: search, $options: 'i' } },
                { productName: { $regex: search, $options: 'i' } },
                { batchNumber: { $regex: search, $options: 'i' } }
            ];
        }

        if (status) query.status = status;
        if (priority) query.priority = priority;

        if (dateFrom || dateTo) {
            query.createdAt = {};
            if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
            if (dateTo) query.createdAt.$lte = new Date(dateTo);
        }

        const skip = (page - 1) * limit;
        const workOrders = await WorkOrder.find(query)
            .populate('assignedTo', 'name email')
            .populate('createdBy', 'name email')
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ createdAt: -1 });

        const total = await WorkOrder.countDocuments(query);

        res.json({
            workOrders,
            pagination: {
                total,
                pages: Math.ceil(total / limit),
                currentPage: parseInt(page)
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar ordens de trabalho', error: error.message });
    }
};

// Obter uma ordem de trabalho por ID
exports.getWorkOrderById = async (req, res) => {
    try {
        const workOrder = await WorkOrder.findById(req.params.id)
            .populate('assignedTo', 'name email')
            .populate('createdBy', 'name email');

        if (!workOrder) {
            return res.status(404).json({ message: 'Ordem de trabalho não encontrada' });
        }

        res.json(workOrder);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar ordem de trabalho', error: error.message });
    }
};

// Criar uma nova ordem de trabalho
exports.createWorkOrder = async (req, res) => {
    try {
        const { workOrderNumber, productName, batchNumber, description, priority, dueDate, estimatedHours } = req.body;

        // Verificar se o número já existe
        const existing = await WorkOrder.findOne({ workOrderNumber });
        if (existing) {
            return res.status(400).json({ message: 'Número de ordem de trabalho já existe' });
        }

        const workOrder = new WorkOrder({
            workOrderNumber,
            productName,
            batchNumber,
            description,
            priority,
            dueDate,
            estimatedHours,
            createdBy: req.user.id
        });

        await workOrder.save();
        res.status(201).json(workOrder);
    } catch (error) {
        res.status(400).json({ message: 'Erro ao criar ordem de trabalho', error: error.message });
    }
};

// Atualizar uma ordem de trabalho
exports.updateWorkOrder = async (req, res) => {
    try {
        const { status, progress, assignedTo, notes, actualHours, completionDate } = req.body;

        let updateData = {};
        if (status) updateData.status = status;
        if (progress !== undefined) updateData.progress = progress;
        if (assignedTo) updateData.assignedTo = assignedTo;
        if (notes) updateData.notes = notes;
        if (actualHours) updateData.actualHours = actualHours;
        if (completionDate) updateData.completionDate = completionDate;

        const workOrder = await WorkOrder.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        ).populate('assignedTo', 'name email').populate('createdBy', 'name email');

        if (!workOrder) {
            return res.status(404).json({ message: 'Ordem de trabalho não encontrada' });
        }

        res.json(workOrder);
    } catch (error) {
        res.status(400).json({ message: 'Erro ao atualizar ordem de trabalho', error: error.message });
    }
};

// Deletar uma ordem de trabalho
exports.deleteWorkOrder = async (req, res) => {
    try {
        const workOrder = await WorkOrder.findByIdAndDelete(req.params.id);

        if (!workOrder) {
            return res.status(404).json({ message: 'Ordem de trabalho não encontrada' });
        }

        res.json({ message: 'Ordem de trabalho deletada com sucesso' });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao deletar ordem de trabalho', error: error.message });
    }
};

// Obter estatísticas de ordens de trabalho
exports.getStatistics = async (req, res) => {
    try {
        const total = await WorkOrder.countDocuments();
        const byStatus = await WorkOrder.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);
        const byPriority = await WorkOrder.aggregate([
            { $group: { _id: '$priority', count: { $sum: 1 } } }
        ]);

        res.json({
            total,
            byStatus,
            byPriority
        });
    } catch (error) {
        res.status(500).json({ message: 'Erro ao obter estatísticas', error: error.message });
    }
};
