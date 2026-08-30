const aulaModel = require('../models/aulasModel');

exports.createAula = async (req, res) => {
    try {
        const { curso } = req.body;

        if (!curso) {
            return res.status(400).json({ message: 'Curso es obligatorio' });
        }

        const result = await aulaModel.createAula(curso);

        res.status(201).json({
            message: 'Aula creada',
            id: result.insertId
        });

    } catch (err) {
        if (err.message === 'El curso ya existe') {
            return res.status(409).json({ message: err.message });
        }

        if (err.message === 'Curso es obligatorio') {
            return res.status(400).json({ message: err.message });
        }

        res.status(500).json({ message: err.message });
    }
};

exports.readAulas = async (req, res) => {
    try {
        const result = await aulaModel.readAulas();
        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateAula = async (req, res) => {
    try {
        const { curso } = req.body;
        const { id } = req.params;

        if (!curso) {
            return res.status(400).json({ message: 'Curso es obligatorio' });
        }

        if (!id || isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        await aulaModel.updateAula(curso, id);

        res.json({
            message: 'Aula actualizada'
        });

    } catch (err) {
        if (err.message === 'Aula no encontrada') {
            return res.status(404).json({ message: err.message });
        }

        if (err.message === 'El curso ya existe') {
            return res.status(409).json({ message: err.message });
        }

        if (
            err.message === 'Curso es obligatorio' ||
            err.message === 'El curso es obligatorio' ||
            err.message === 'El id es obligatorio'
        ) {
            return res.status(400).json({ message: err.message });
        }

        res.status(500).json({ message: err.message });
    }
};

exports.deleteAula = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        await aulaModel.deleteAula(id);

        res.json({
            message: 'Aula eliminada'
        });

    } catch (err) {
        if (err.message === 'Aula no encontrada') {
            return res.status(404).json({ message: err.message });
        }

        if (err.message === 'El aula no se puede eliminar. Tiene guardias asignadas') {
            return res.status(409).json({ message: err.message });

        }

        res.status(500).json({ message: err.message });
    }
};

exports.readAula = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        const result = await aulaModel.readAula(id);

        if (!result) {
            return res.status(404).json({ message: 'Aula no encontrada' });
        }

        res.json(result);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};