const espacioModel = require('../models/espaciosModel');

exports.createEspacio = async (req, res) => {
    try {
        const { nombre } = req.body;

        if (!nombre) {
            return res.status(400).json({ message: 'Nombre es obligatorio' });
        }

        const result = await espacioModel.createEspacio(nombre);

        res.status(201).json({
            message: 'Espacio creada',
            id: result.insertId
        });
    } catch (err) {
        if (err.message === 'El espacio ya existe') {
            return res.status(409).json({ message: err.message });
        }

        if (err.message === 'Nombre es obligatorio') {
            return res.status(400).json({ message: err.message });
        }

        res.status(500).json({ message: err.message });
    }
};

exports.readEspacios = async (req, res) => {
    try {
        const result = await espacioModel.readEspacios();

        res.json(result);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }

};

exports.updateEspacio = async (req, res) => {
    try {
        const { nombre } = req.body;
        const { id } = req.params

        if (!nombre) {
            return res.status(400).json({ message: 'Nombre es obligatorio' });
        }

        if (!id || isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        await espacioModel.updateEspacio(nombre, id);

        res.json(
            { message: 'Espacio Actualizado' }
        );
    } catch (err) {

        if (err.message === 'Espacio no encontrado') {
            return res.status(404).json({ message: err.message });
        }

        return res.status(500).json(err);
    }



};

exports.deleteEspacio = async (req, res) => {

    try {
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        await espacioModel.deleteEspacio(id);

        res.json({
            message: 'Espacio Eliminado',
        });

    } catch (err) {
        
        if (err.message === 'Espacio no encontrado') {
            return res.status(404).json({ message: err.message });
        }

        if (err.message === 'El espacio no se puede eliminar. Tiene guardias asignadas') {
            return res.status(409).json({ message: err.message });
        }

        return res.status(500).json(err);
    }

};

exports.readEspacio = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        const result = await espacioModel.readEspacio(id);

        res.json(result);
    } catch (err) {
        if (err.message === 'Espacio no encontrado') {
            return res.status(404).json({ message: err.message });
        }
        return res.status(500).json(err);
    }
};