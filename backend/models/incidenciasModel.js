const db = require('../config/db').promise();
const guardiasModel = require('./guardiasModel');

/*
Este metodo es para crear una incidencia en la base de datos pero antes se validan los datos y que la guardia exista
*/
exports.createIncidencia = async (id_guardia, incidencia) => {
    if ((!id_guardia || isNaN(id_guardia)) || (!incidencia || incidencia.trim() === '')) {
        throw new Error('Faltan datos obligatorios');
    }

    const guardia = await guardiasModel.readGuardia(id_guardia);

    if (!guardia) {
        throw new Error('La guardia no existe')
    }

    const sql = 'INSERT INTO incidencias (fecha, dni, id_guardia, incidencia) VALUES (?,?,?,?)';

    const [result] = await db.query(sql, [guardia.fecha, guardia.dni, id_guardia, incidencia]);

    return result;

};

/*
Aqui realizamos la consulta para obtener las incidencias de la base de datos
*/
exports.readIncidencias = async () => {
    const sql = 'SELECT i.id_guardia, i.fecha, i.incidencia, p.nombre AS profesor, a.curso AS aula, e.nombre AS espacio, g.hora_inicio, g.hora_fin FROM incidencias i JOIN guardias g ON i.id_guardia = g.id_guardia JOIN profesores p ON i.dni = p.dni LEFT JOIN aulas a ON g.id_aula = a.id_aula LEFT JOIN espacios e ON g.id_espacio = e.id_espacio ORDER BY g.id_guardia;';

    const [result] = await db.query(sql);

    return result;
};


/*
Aqui se realiza la consulta de las incidencias de una guardia
*/
exports.readIncidenciasGuardia = async (idGuardia) => {
    if (!idGuardia || isNaN(idGuardia)) {
        throw new Error('El id de la guardia es incorrecto');
    }
    const sql = 'SELECT * FROM incidencias WHERE id_guardia = ?';

    const [result] = await db.query(sql, [idGuardia]);

    return result;
    
};

/*
Esta funcion es para modificar una incidenciapero antes se validan los datos
*/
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

/*
Esta funcion es para borrar una incidencia de la base de datos
*/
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

/*
Esta funcion es para consultar una incidencia en especifico de la base de datos
*/
exports.readIncidencia = async (id) => {
    if (!id || isNaN(id)) {
        throw new Error('El id es obligatorio');
    }

    const sql = 'SELECT * FROM incidencias WHERE id_incidencias = ?';

    const [result] = await db.query(sql, [id]);

    return result[0];
};