const db = require('../config/db').promise();
const guardiasModel = require('./guardiasModel');
const regexHora = /^([01]\d|2[0-3]):([0-5]\d)$/;

exports.createIncidencia = async (hora, id_guardia, incidencia) => {
    if ((!id_guardia || isNaN(id_guardia)) || (!incidencia || incidencia.trim() === '')) {
        throw new Error('Faltan datos obligatorios');
    }

    if (!hora || hora.trim() === '' || !regexHora.test(hora.trim())) {
        throw new Error('La hora es incorrecta');
    }

    const guardia = await guardiasModel.readGuardia(id_guardia);

    if (!guardia) {
        throw new Error('La guardia no existe')
    }

    const horaInicio = new Date(`1970-01-01T${guardia.hora_inicio}`);
    const horaFin = new Date(`1970-01-01T${guardia.hora_fin}`);
    const horaDate = new Date(`1970-01-01T${hora.trim()}`);

    if (!(horaDate >= horaInicio && horaDate <= horaFin)) {
            throw new Error('La hora esta fuera del tramo horario de la guardia');
        }

    const sql = 'INSERT INTO incidencias (fecha, hora, dni, id_guardia, incidencia) VALUES (?,?,?,?,?)';

    const [result] = await db.query(sql, [guardia.fecha, hora.trim(), guardia.dni, id_guardia, incidencia]);

    return result;

};

exports.readIncidencias = async () => {
    const sql = 'SELECT i.id_guardia, i.fecha, i.hora, i.incidencia, p.nombre AS profesor, a.curso AS aula, e.nombre AS espacio, g.hora_inicio, g.hora_fin FROM incidencias i JOIN guardias g ON i.id_guardia = g.id_guardia JOIN profesores p ON i.dni = p.dni LEFT JOIN aulas a ON g.id_aula = a.id_aula LEFT JOIN espacios e ON g.id_espacio = e.id_espacio ORDER BY g.id_guardia;';

    const [result] = await db.query(sql);

    return result;
};

exports.readIncidenciasGuardia = async (idGuardia) => {
    if (!idGuardia || isNaN(idGuardia)) {
        throw new Error('El id de la guardia es incorrecto');
    }
    const sql = 'SELECT * FROM incidencias WHERE id_guardia = ?';

    const [result] = await db.query(sql, [idGuardias]);

    return result;
    
};

exports.updateIncidencia = async (id, incidencia) => {
    if ((!id || isNaN(id)) || (!incidencia || incidencia.trim() === '')) {
        throw new Error('Faltan datos obligatorios');
    }

    const sql = 'UPDATE incidencias SET incidencia = ? WHERE id_incidencias = ?';

    const [result] = await db.query(sql, [incidencia, id]);

    if(result.affectedRows === 0){
        throw new Error('Incidencia no encontrada');
    }

    return result;

};

exports.deleteIncidencia = async (id) => {
    if (!id || isNaN(id)) {
        throw new Error('El id es obligatorio');
    }

    const sql = 'DELETE FROM incidencias WHERE id_incidencias = ?';

    const [result] = await db.query(sql, [id]);

    if(result.affectedRows === 0){
        throw new Error('Incidencia no encontrada');
    }

    return result;

    
};

exports.readIncidencia = async (id) => {
    if (!id || isNaN(id)) {
        throw new Error('El id es obligatorio');
    }

    const sql = 'SELECT * FROM incidencias WHERE id_incidencias = ?';

    const [result] = await db.query(sql, [id]);

    return result[0];
};