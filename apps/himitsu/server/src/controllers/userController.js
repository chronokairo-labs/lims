const User = require('../models/User');
const { validationResult } = require('express-validator');

// Obter todos os usuários
const getAllUsers = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, role, department, isActive } = req.query;

        // Construir filtro
        const filter = {};
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }
        if (role) filter.role = role;
        if (department) filter.department = department;
        if (isActive !== undefined) filter.isActive = isActive === 'true';

        const users = await User.find(filter)
            .select('-password')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await User.countDocuments(filter);

        res.json({
            users,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Erro interno do servidor', error: error.message });
    }
};

// Obter usuário por ID
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'Usuário não encontrado' });
        }
        res.json({ user });
    } catch (error) {
        res.status(500).json({ message: 'Erro interno do servidor', error: error.message });
    }
};

// Criar usuário
const createUser = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, email, password, role, department } = req.body;

        // Verificar se usuário já existe
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Usuário já existe' });
        }

        // Criar usuário
        const user = new User({
            name,
            email,
            password,
            role,
            department
        });

        await user.save();

        // Retornar usuário sem senha
        const userResponse = await User.findById(user._id).select('-password');

        res.status(201).json({
            message: 'Usuário criado com sucesso',
            user: userResponse
        });
    } catch (error) {
        res.status(500).json({ message: 'Erro interno do servidor', error: error.message });
    }
};

// Atualizar usuário
const updateUser = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { name, email, role, department, isActive, password } = req.body;
        const userId = req.params.id;

        // Verificar se usuário existe
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'Usuário não encontrado' });
        }

        // Verificar se email já está em uso por outro usuário
        if (email && email !== user.email) {
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res.status(400).json({ message: 'Email já está em uso' });
            }
        }

        // Atualizar campos
        if (name) user.name = name;
        if (email) user.email = email;
        if (role) user.role = role;
        if (department) user.department = department;
        if (isActive !== undefined) user.isActive = isActive;
        if (password) user.password = password; // Será hasheada pelo pre-save hook

        await user.save();

        // Retornar usuário atualizado sem senha
        const updatedUser = await User.findById(userId).select('-password');

        res.json({
            message: 'Usuário atualizado com sucesso',
            user: updatedUser
        });
    } catch (error) {
        res.status(500).json({ message: 'Erro interno do servidor', error: error.message });
    }
};

// Deletar usuário
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'Usuário não encontrado' });
        }

        // Não permitir deletar o próprio usuário
        if (req.user.id === req.params.id) {
            return res.status(400).json({ message: 'Não é possível deletar o próprio usuário' });
        }

        await User.findByIdAndDelete(req.params.id);

        res.json({ message: 'Usuário deletado com sucesso' });
    } catch (error) {
        res.status(500).json({ message: 'Erro interno do servidor', error: error.message });
    }
};

// Obter estatísticas de usuários
const getUserStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const activeUsers = await User.countDocuments({ isActive: true });
        const inactiveUsers = await User.countDocuments({ isActive: false });

        const roleStats = await User.aggregate([
            { $group: { _id: '$role', count: { $sum: 1 } } }
        ]);

        const departmentStats = await User.aggregate([
            { $group: { _id: '$department', count: { $sum: 1 } } }
        ]);

        res.json({
            total: totalUsers,
            active: activeUsers,
            inactive: inactiveUsers,
            roles: roleStats,
            departments: departmentStats
        });
    } catch (error) {
        res.status(500).json({ message: 'Erro interno do servidor', error: error.message });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    getUserStats
};