const profesoresModel = require('../models/profesoresModel');

exports.createProfesor = async (req, res) => {
    try {
        const { dni, nombre, correo, ocupacion, usuario } = req.body;

        if (!dni) {
            return res.status(400).json({ message: 'El dni es obligatorio' });
        }

        if (!nombre) {
            return res.status(400).json({ message: 'El nombre es obligatorio' });
        }

        if (!correo) {
            return res.status(400).json({ message: 'El correo es obligatorio' });
        }

        if (!ocupacion) {
            return res.status(400).json({ message: 'La ocupación es obligatoria' });
        }

        if (!usuario) {
            return res.status(400).json({ message: 'El usuario es obligatorio' });
        }

        const result = await profesoresModel.createProfesor(dni, nombre, correo, ocupacion, usuario);


        res.json({
            message: 'Profesor Creado',
            id: result.insertId

        });

    } catch (err) {

        console.error("ERROR AL CREAR PROFESOR:", err);

        if (err.message === 'El dni ya existe') {
            return res.status(409).json({ message: err.message });
        }

        return res.status(500).json({
            message: err.message
        });
    }


};

exports.readProfesorUsuario = async (req, res) => {

    try {

        const { idUsuario } = req.params;

        if (!idUsuario) {
            return res.status(400).json({ message: 'Id usuario invalido' });
        }

        const result = await profesoresModel.readProfesorUsuario(idUsuario);

        res.json(result);

    } catch (err) {

        if (err.message === 'Profesor no encontrado') {
            return res.status(404).json({ message: err.message });
        }

        return res.status(500).json(err);

    }
};


exports.readProfesor = async (req, res) => {

    try {
        const { dni } = req.params;

        if (!dni) {
            return res.status(400).json({ message: 'Dni inválido' });
        }

        const result = await profesoresModel.readProfesor(dni);

        res.json(result);
    } catch (err) {
        if (err.message === 'Profesor no encontrado') {
            return res.status(404).json({ message: err.message });
        }

        return res.status(500).json(err);
    }


};

exports.readProfesores = async (req, res) => {
    try {

        const result = await profesoresModel.readProfesores();

        res.json(result);

    } catch (err) {

        return res.status(500).json(err);

    }
};

exports.updateProfesor = async (req, res) => {
    try {
        const { correo, password, ocupacion } = req.body;
        const { dni } = req.params;

        if (!dni) {
            return res.status(400).json({ message: 'El dni es obligatorio' });
        }

        if (!correo) {
            return res.status(400).json({ message: 'El correo es obligatorio' });
        }

        if (!ocupacion) {
            return res.status(400).json({ message: 'La ocupación es obligatoria' });
        }

        if (!password) {
            return res.status(400).json({ message: 'La contraseña es obligatoria' });
        }

        await profesoresModel.updateProfesor(dni, correo, password, ocupacion);

        res.json({
            message: 'Profesor Actualizado',
        });

    } catch (err) {
        if (err.message === 'El profesor no existe') {
            return res.status(404).json({ message: err.message });
        }
        return res.status(500).json(err);
    }




};

exports.deleteProfesor = async (req, res) => {
    try {
        const { dni } = req.params;

        if (!dni) {
            return res.status(400).json({ message: 'El dni es obligatorio' });
        }
        await profesoresModel.deleteProfesor(dni);

        res.json({
            message: 'Profesor Eliminado',
        });
    } catch (err) {

        if (err.message === 'El profesor no existe') {
            return res.status(404).json({ message: err.message });
        }

        if (err.message === 'No se puede eliminar al profesor. Tiene guardias asignadas') {
            
            return res.status(409).json({ message: err.message });
        }

        return res.status(500).json(err);
    }
}

exports.importarProfesores = async (req, res) => {

    try {

        if (!req.file) {
            return res.status(400).json({
                message: "Debe seleccionar un archivo"
            });
        }

        const resultado = await profesoresModel.importarProfesores(req.file);

        res.json(
            {
                insertados: resultado.insertados,
                errores: resultado.errores.error
            }
        );

    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    }

}