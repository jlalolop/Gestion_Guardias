const espacioModel = require('../models/espaciosModel');
/*
Este metodo es para llamar el metodo de crear un espacio del modelo, antes de esto
que el nombre del espacio no sea nulo, tambien mantenemos un control sobre el tipo del error. Una vex se complete 
la creación se envia un json con el mensaje de espacio creado y el id asignado
 */
exports.createEspacio = async (req, res) => {
    try {
        const { nombre } = req.body;

        if (!nombre) {
            return res.status(400).json({ message: 'Nombre es obligatorio' });
        }

        const result = await espacioModel.createEspacio(nombre);

        res.status(201).json({
            message: 'Espacio creado',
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
/*
 Este metodo es para llamar la funcion de leer espacios del modelo, los espacios se devuelven en un json
 */
exports.readEspacios = async (req, res) => {
    try {
        const result = await espacioModel.readEspacios();

        res.json(result);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }

};
/*
Aqui llamamos al metodo de actualizar un espacio del modelo, antes de esto comprobamos que el nombre del 
espacio y el id no sean nulos, mantenemos un control del tipo de error posible, se devuelve un mensaje en un json en caso de 
actualizarse el espacio.
 */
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
/*
Este metodo es para llamar la función de eliminar un espacio del modelo, se comprueba 
que el id no sea nulo, se mantiene un control del error, y si se elimina el espacio se 
devuelve un mensaje de confirmación.
 */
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