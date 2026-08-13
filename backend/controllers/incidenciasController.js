const incidenciasModel = require('../models/incidenciasModel');


exports.createIncidencia = async (req, res) => {
    try {
        const { hora, id_guardia, incidencia } = req.body;
        console.log(id_guardia);



        if (!hora) {
            return res.status(400).json({ message: 'La hora es obligatoria' });
        }

        if (!id_guardia) {
            return res.status(400).json({ message: 'El id de la guardia es obligatorio' });
        }

        if (!incidencia) {
            return res.status(400).json({ message: 'La incidencia es obligatoria' })
        }

        const result = await incidenciasModel.createIncidencia(hora, id_guardia, incidencia);

        res.json({
            message: 'Incidencia Creada',
            id: result.insertId

        });
    } catch (err) {

        if (err.message === 'La guardia no existe') {
            return res.status(409).json({ message: err.message });
        }

        if (err.message === 'Faltan datos obligatorios') {
            return res.status(400).json({ message: err.message });
        }

        if (err.message === 'La hora es incorrecta') {
            return res.status(400).json({ message: err.message });
        }

        if (err.message === 'La hora esta fuera del tramo horario de la guardia') {
            return res.status(400).json({ message: err.message });
        }

        res.status(500).json({ message: err.message });
    }






};

exports.readIncidencias = async (req, res) => {
    try {

        const result = await incidenciasModel.readIncidencias();

        res.json(result);

    } catch (err) {
        return res.status(500).json(err);
    }
    const result = await incidenciasModel.readIncidencias();
};

exports.readIncidenciasGuardia = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        const result = await incidenciasModel.readIncidenciasGuardia(id);

        res.json(result);

    } catch (err) {

        if (err.message === 'El id de la guardia es incorrecto') {
            return res.status(400).json({ message: err.message });
        }

        return res.status(500).json(err);
    }



};

exports.updateIncidencia = async (req, res) => {
    try {

        const { incidencia } = req.body;
        const { id } = req.params;


        if (!incidencia) {
            return res.status(400).json({ message: 'La incidencia es obligatoria' })
        }

        if (!id || isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        await incidenciasModel.updateIncidencia(id, incidencia);

        res.json({
            message: 'Incidencia Actualizada'
        });

    } catch (err) {
        if (err.message === 'Incidencia no encontrada') {
            return res.status(404).json({ message: err.message });
        }

        return res.status(500).json(err);
    }

};

exports.deleteIncidencia = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        await incidenciasModel.deleteIncidencia(id);

        res.json({
            message: 'Incidencia Eliminada'
        });

    } catch (err) {
        if (err.message === 'Incidencia no encontrada') {
            return res.status(404).json({ message: err.message });
        }

        return res.status(500).json(err);
    }

};

exports.readIncidencia = async (req, res) => {
    
    try {
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        const result = incidenciasModel.readIncidencia(id);

        res.json(result);

    } catch (err) {
        return res.status(500).json(err);
    }

};