const aulaModel = require('../models/aulasModel');
/**
 Este metodo es para llamar al metodo de crear el aula en el modelo,
 antes de llamar al metodo del modelo comprobamos que el curso no sea nulo, o que no tenga valor.
 Tambien tenemos un control sobre el tipo de errores que devuelve, si se crea el aula se devuelve un mensaje 
 de confirmación y el id del aula creada
 */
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

/**
 Este metodo es para llamar al metodo de leer aulas del modelo, se devuelven las aulas en un json
 */

exports.readAulas = async (req, res) => {
    try {
        const result = await aulaModel.readAulas();
        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
/**
 Este metodo es para llamar al metodo de actualizar del modelo, antes de esto comprbamos
 que los parametros necesarios no sean nulos, tambien mantenemos un control sobre el tipo de error.
 Si se actualiza el aula se manda un mensaje de confirmacion
 */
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

/*
    Este metodo es para llamar al metodo de eliminar un aula del modelo, comprobamos que el id no sea nulo
    y mantenemos un control sobre el tipo de error. Si se elimina el aula se manda un mensaje de confirmacion

 */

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
/*
Este metodo es para llamar al metodo de leer un aula en especifico del modelo, 
comprobamos que el id no sea nulo antes de la llamada. Se devuelve en un json
 */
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