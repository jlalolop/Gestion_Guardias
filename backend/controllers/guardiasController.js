const guardiasModel = require('../models/guardiasModel');
const profesoresModel = require('../models/profesoresModel');
const aulasModel = require('../models/aulasModel');
const espaciosModel = require('../models/espaciosModel');
const {
    enviarCorreoGuardiaCreate,
    enviarCorreoGuardiaUpdateProfesorAsignado,
    enviarCorreoGuardiaUpdateProfesorAnterior
} = require('../services/mailService');
/* 
En este metodo se llama a la funcion para crear una guardia en el modelo, se controla que 
los parametros necesarios para la creación no sean nulos, se mantiene un control sobre los posibles tipos de errores 
y se devuelve un mensaje de confirmacion si se crea la guardia, y tambien mandamos un correo al profesor asignado
 */
exports.createGuardia = async (req, res) => {
    try {
        const { fecha, hora_inicio, id_aula, id_espacio, dni, curso } = req.body;

        if (!fecha)
            return res.status(400).json({ message: 'La fecha es obligatoria' });

        if (!hora_inicio)
            return res.status(400).json({ message: 'La hora de inicio es obligatoria' });

        if (!id_aula && !id_espacio)
            return res.status(400).json({ message: 'Se debe proporcionar un aula o un espacio' });

        if (id_aula && id_espacio)
            return res.status(400).json({ message: 'Se debe proporcionar sólo un aula o un espacio' });

        if (!dni)
            return res.status(400).json({ message: 'Se debe asignar un profesor' });

        const result = await guardiasModel.createGuardia(
            fecha,
            hora_inicio,
            id_aula,
            id_espacio,
            dni,
            curso
        );

        const guardia = await guardiasModel.readGuardia(result.insertId);
        const profesor = await profesoresModel.readProfesor(dni);

        if (id_aula) {
            const aula = await aulasModel.readAula(id_aula);

            enviarCorreoGuardiaCreate(
                profesor.correo,
                profesor.nombre,
                fecha,
                hora_inicio,
                guardia.hora_fin,
                aula.curso,
                null
            ).catch(console.error);

        } else {

            const espacio = await espaciosModel.readEspacio(id_espacio);

            enviarCorreoGuardiaCreate(
                profesor.correo,
                profesor.nombre,
                fecha,
                hora_inicio,
                guardia.hora_fin,
                null,
                espacio.nombre
            ).catch(console.error);
        }

        res.json({
            message: 'Guardia Creada',
            id: result.insertId
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
/*
En este metodo llamamos a la funcion para crear todas las guardias de una vez del modelo, esto se usa en 
la organizacion inicial, se comprueba que viene de una forma correcta el array de guardias y se mantiene un control
sobre los posibles tipos de errores, si se crean se manda un mensaje de confirmacion y la longitud del array para saber cuantas
guardias se han creado
 */
exports.createGuardiasCurso = async (req, res) => {

    try {

        const { guardias } = req.body;

        if (!guardias || !Array.isArray(guardias)) {
            return res.status(400).json({
                message: "Las guardias no son válidas"
            });
        }

        await guardiasModel.createGuardiasCurso(guardias);

        res.json({
            message: "Curso guardado correctamente",
            guardias: guardias.length
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: error.message
        });
    }
};

/*
En este metodo se llama a la funcion para leer las guardias del modelo, estas se devuelven en un json
 */

exports.readGuardias = async (req, res) => {
    try {

        const result = await guardiasModel.readGuardias();

        res.json(result);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
/*
En este metodo llamamos a la funcion para actualizar una guardia, antes de esto se comprueban que los parametros
para actualizar la guardia no sean nulos, se mantiene un control sobre los datos nuevos y viejos para mandar 
un correo al profesor anterior y al nuevo en el caso de que se cambie el profesor. Se mantiene un control de los posibles
tipos de errores
*/
exports.updateGuardia = async (req, res) => {
    try {

        const { id_aula, id_espacio, dni, curso } = req.body;
        const { id } = req.params;

        if (!id_aula && !id_espacio)
            return res.status(400).json({ message: 'Se debe proporcionar un aula o un espacio' });

        if (id_aula && id_espacio)
            return res.status(400).json({ message: 'Solo aula o espacio' });

        if (!dni)
            return res.status(400).json({ message: 'Se debe asignar un profesor' });

        const guardiaAnterior = await guardiasModel.readGuardia(id);

        await guardiasModel.updateGuardia(id, id_aula, id_espacio, dni, curso);

        const guardiaNueva = await guardiasModel.readGuardia(id);

        const profesorNuevo = await profesoresModel.readProfesor(dni);

        enviarCorreoGuardiaUpdateProfesorAsignado(
            profesorNuevo.correo,
            profesorNuevo.nombre,
            guardiaNueva.fecha,
            guardiaNueva.hora_inicio,
            guardiaNueva.hora_fin,
            guardiaNueva.aula,
            guardiaNueva.espacio
        ).catch(console.error);

        if (guardiaAnterior.dni !== dni) {

            const profesorViejo = await profesoresModel.readProfesor(guardiaAnterior.dni);

            enviarCorreoGuardiaUpdateProfesorAnterior(
                profesorViejo.correo,
                profesorViejo.nombre,
                guardiaAnterior.fecha,
                guardiaAnterior.hora_inicio,
                guardiaAnterior.hora_fin,
                guardiaAnterior.aula,
                guardiaAnterior.espacio
            ).catch(console.error);
        }

        res.json({
            message: 'Guardia actualizada'
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
/*
Este metodo es para llamar a la función para eliminar una guardia del modelo, se comprueba que el id 
no sea nulo y se mantiene un control sobre los posible tipos de errores. Si se elimina la guardia
se manda un mensaje de confirmacion
 */

exports.deleteGuardia = async (req, res) => {
    try {

        const { id } = req.params;

        if (!id || isNaN(id))
            return res.status(400).json({ message: 'ID inválido' });

        await guardiasModel.deleteGuardia(id);

        res.json({
            message: 'Guardia Eliminada'
        });

    } catch (err) {

        if (err.message === 'Guardia no encontrada') {
            return res.status(404).json({ message: err.message });
        }

        res.status(500).json({ message: err.message });
    }
};
/*
Este metodo es para llamar a la funcion de leer una sola guardia del modelo, se comprueba que el id no sea nulo y 
se devuelve la guardia en un json
 */
exports.readGuardia = async (req, res) => {
    try {

        const { id } = req.params;

        if (!id || isNaN(id))
            return res.status(400).json({ message: 'ID inválido' });

        const result = await guardiasModel.readGuardia(id);

        if (!result) {
            return res.status(404).json({ message: 'Guardia no encontrada' });
        }

        res.json(result);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
/*
Este metodo es para llamar la funcion de asignar automaticamente un curso a un profesor, 
se comprube que los datos necesarios no sean nulos y se llama al metodo, y se envian correos de aviso a los profesores afectados
por los cambios
 */
exports.asignarCursoAutomaticamente = async (req, res) => {

    try {
        const { fecha, hora_inicio, curso } = req.body;

        if (!fecha) {
            return res.status(400).json({ message: 'La fecha es obligatoria' });
        }

        if (!hora_inicio) {
            return res.status(400).json({ message: 'La hora de inicio es obligatoria' });
        }

        const asignaciones = await guardiasModel.asignarCursoAutomaticamente(fecha, hora_inicio, curso);

        for (const asignacion of asignaciones) {

            const guardia = await guardiasModel.readGuardia(asignacion.id_guardia);
            const profesor = await profesoresModel.readProfesor(asignacion.dni);

            enviarCorreoGuardiaUpdateProfesorAsignado(
                profesor.correo,
                profesor.nombre,
                guardia.fecha,
                guardia.hora_inicio,
                guardia.hora_fin,
                guardia.aula,
                guardia.espacio
            ).catch(console.error);
        };

        res.json({
            message: 'Asignacion Realizada'
        })
    } catch (err) {

        res.status(500).json({ message: err.message });

    }


}
/*
Este metodo es para llamar a la funcion de obtener las guardias para modificar hasta final de curso, este metodo se usa 
cuando se modifica una guardia y el sistema te pregunta si quieres realizar los cambios hasta el final de curso, comrpbamos
que los datos necesarios no sean nulos, y devolvemos la informacion en un json
 */
exports.obtenerGuardiaParaAutoCompletar = async (req, res) => {
    try {
        const { fecha, horaInicio, dni } = req.query;

        
        const result = await guardiasModel.obtenerGuardiaParaAutoCompletar(fecha, horaInicio, dni);

        if (!result) {
            return res.status(404).json({ message: 'Guardia no encontrada' });
        }

        res.json(result);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }

}
/*
En este metodo llamamos la funcion de consultar puntuacion del modelo, esta se usa cuando quieres asignar una guardia en un curso
pero no de forma automatica, aqui no comprobamos que los valores sean nulos por que al llamarlo en el frontend no se 
meten los datos desde un form, y estan validados previamente
 */
exports.consultarPutnuacion = async (req, res) => {
    try{
        
        const {fecha, horaInicio } = req.query;

        const result = await guardiasModel.consultarPuntuacion(fecha, horaInicio);

        res.json(result);

    }catch(error){
        res.status(500).json({ message: error.message });
    }
}
