const incidenciasModel = require('../models/incidenciasModel');

/*
Aqui llamamos a la funcion para crear una incidencia del modelo, comprobamos que los datos necesarios
no sean nulos y mantenemos un control sobre los posibles tipos de errores, y devolvemos un mensaje 
de confirmacion si se crea la incidencia.
 */
exports.createIncidencia = async (req, res) => {
    try {
        const { id_guardia, incidencia } = req.body;


        if (!id_guardia) {
            return res.status(400).json({ message: 'El id de la guardia es obligatorio' });
        }

        if (!incidencia) {
            return res.status(400).json({ message: 'La incidencia es obligatoria' })
        }

        const result = await incidenciasModel.createIncidencia(id_guardia, incidencia);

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

        res.status(500).json({ message: err.message });
    }






};

/*
Este metodo llama a la funcion de leer las incidencias y las devuelve en un json
 */
exports.readIncidencias = async (req, res) => {
    try {

        const result = await incidenciasModel.readIncidencias();

        res.json(result);

    } catch (err) {
        return res.status(500).json(err);
    }
    const result = await incidenciasModel.readIncidencias();
};
/*
Este metodo es similar al anterior, la diferencia es a la funcion que llaman en el modelo, 
ya que en este se devuelve informacion de las guardias donde se producen las incidencias
 */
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
/*Aqui llamamos al metodo de actualizar una incidencia del modelo, comprobamos que los datos
necesarios para la actualizacion no sean nulos, mantenemos un control sobre los tipos de errores 
y mandamos un mensaje de confirmacion si se actualiza la guardia
 */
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
/*
Este metodo es para llamar a la funcion de eliminar una incidencia del modelo, comprobamos que el id no
sea nulo, controlamos los tipos de errores y devolvemos un mensaje de confirmación si se elimina la incidencia
 */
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
/*
Este metodo es para llamar a la funcion del modelo de leer una incidencia, comprobamos que el id de la incidencia no sea nulo
y se devuelve la incidencia en un json
 */
exports.readIncidencia = async (req, res) => {
    
    try {
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        const result = await incidenciasModel.readIncidencia(id);

        res.json(result);

    } catch (err) {
        return res.status(500).json(err);
    }

};