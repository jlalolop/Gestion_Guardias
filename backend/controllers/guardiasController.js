const guardiasModel = require('../models/guardiasModel');
const profesoresModel = require('../models/profesoresModel');
const aulasModel = require('../models/aulasModel');
const espaciosModel = require('../models/espaciosModel');
const {
    enviarCorreoGuardiaCreate,
    enviarCorreoGuardiaUpdateProfesorAsignado,
    enviarCorreoGuardiaUpdateProfesorAnterior
} = require('../services/mailService');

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

exports.readGuardias = async (req, res) => {
    try {

        const result = await guardiasModel.readGuardias();

        res.json(result);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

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

exports.consultarPutnuacion = async (req, res) => {
    try{
        
        const {fecha, horaInicio } = req.query;

        const result = await guardiasModel.consultarPuntuacion(fecha, horaInicio);

        res.json(result);

    }catch(error){
        res.status(500).json({ message: error.message });
    }
}
