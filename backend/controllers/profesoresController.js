const profesoresModel = require('../models/profesoresModel');

/*
Este metodo es para llamar a la funcion de crear un profesor del modelo, comprobamos que los datos para crear un
profesor no sean nulos, mantenemos un control sobre los posibles tipos de errores y mandamos un mensaje de 
confirmacion si crea correctamente el profesor
 */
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

/*
Este metodo es para leer un profesor al iniciar sesion, se llama a la funcion de leer un profesor con el 
id del usuario del modelo, se comprueba que el id no sea nulo, se mantiene un control sobre el posible tipo de errores,
y se devuelve en un json
 */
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

/*
Este metodo es para un leer un profesor llamando a la funcion de leer un profesor del modelo, se comprueba que el dni 
no sea nulo, se mantiene un control de los posibles tipos de errores, y se envian los datos del profesor en un json
 */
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

/*
En este metodo llamamos a la funcion de leer los profesores del modelo y se devuelven en un json
 */
exports.readProfesores = async (req, res) => {
    try {

        const result = await profesoresModel.readProfesores();

        res.json(result);

    } catch (err) {

        return res.status(500).json(err);

    }
};

/*
Este metodo es para actualiar los datos de un profesor, se comprueba que los datos no son nulos, se llama a la funcion
del modelo con los parametros necesarios, se mantiene un control sobre los errores y se devuelve un mensaje de confirmacion
 */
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
/*
Este metodo es para eliminar un profesor, se comprueba que el dni no sea nulo, se llama a la funcion del modelo,
mantenemos un control sobre los errores, y mandamos un mensaje de confirmación 

 */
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

/*
Este metodo es para importar profesores desde un archivo .csv o .xslx, se comprueba que el archivo no sea nulo, se llama
a la funcion del modelo y se envia un json con los profesores insetados y los errores
 */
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