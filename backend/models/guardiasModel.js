const db = require('../config/db').promise();
const aulasModel = require('./aulasModel');
const espaciosModel = require('./espaciosModel');
const profesoresModel = require('./profesoresModel');
const fechaInicioCurso = new Date('2025-09-15');
const fechaFinPrimerTrimestre = new Date('2025-12-19');
const fechaInicioSegundoTrimestre = new Date('2026-01-08');
const fechaFinSegundoTrimestre = new Date('2026-03-27');
const fechaInicioTercerTrimestre = new Date('2026-04-06');
const fechaFinCurso = new Date('2026-06-22');
const fechasVacaciones = [new Date('2025-10-13'), new Date('2025-12-08'), new Date('2026-03-02'), new Date('2026-05-01')];
const regexFecha = /^(19|20)\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const regexHora = /^([01]\d|2[0-3]):([0-5]\d)$/;
const horasInicio = ['08:15', '09:15', '10:15', '11:15', '11:45', '12:45', '13:45'];
const horasFin = {
    '08:15': '09:15',
    '09:15': '10:15',
    '10:15': '11:15',
    '11:15': '11:45',
    '11:45': '12:45',
    '12:45': '13:45',
    '13:45': '14:45'
};


exports.createGuardia = async (fecha, hora_inicio, id_aula = null, id_espacio = null, dni, curso = null) => {
    const dniBD = dni.trim();
    const fechaBD = fecha.trim();
    const horaInicioBD = hora_inicio.trim();

    if ((!dni || dniBD === '')) {
        throw new Error('Faltan datos obligatorios');
    }
    if (!fecha || fechaBD === '' || !regexFecha.test(fechaBD)) {
        throw new Error('La fecha es incorrecta');
    }
    if (!hora_inicio || horaInicioBD === '' || !regexHora.test(horaInicioBD)) {
        throw new Error('La hora de inicio es incorrecta');
    }

    if ((!id_aula || isNaN(id_aula)) && (!id_espacio || isNaN(id_espacio))) {
        throw new Error('Se debe proporcionar un espacio o un aula');
    }

    if (id_aula && id_espacio) {
        throw new Error('Se debe proporcionar solo un aula o un espacio');
    }

    const fechaDate = new Date(fechaBD);
    const mismaFecha = (f1, f2) => f1.getFullYear() === f2.getFullYear() &&
        f1.getMonth() === f2.getMonth() &&
        f1.getDate() === f2.getDate();

    const esVacaciones = fechasVacaciones.some(f => mismaFecha(f, fechaDate));
    const esFindeSemana = fechaDate.getDay() === 0 || fechaDate.getDay() === 6;
    const enPrimerTrimestre = fechaDate >= fechaInicioCurso && fechaDate <= fechaFinPrimerTrimestre;
    const enSegundoTrimestre = fechaDate >= fechaInicioSegundoTrimestre && fechaDate <= fechaFinSegundoTrimestre;
    const enTercerTrimestre = fechaDate >= fechaInicioTercerTrimestre && fechaDate <= fechaFinCurso;
    const esLectivo = enPrimerTrimestre || enSegundoTrimestre || enTercerTrimestre;

    if (!esLectivo || esVacaciones || esFindeSemana) {
        throw new Error('La fecha proporcionada no es lectiva');
    }

    const horaLectiva = horasInicio.includes(horaInicioBD);
    if (!horaLectiva) {
        throw new Error('La hora de inicio no es lectiva');
    }

    const hora_fin = horasFin[horaInicioBD];

    const validarUbicacion = async () => {


        if (id_aula) {

            return await aulasModel.readAula(id_aula);

        } else {

            return await espaciosModel.readEspacio(id_espacio);

        }
    };

    const ubicacion = await validarUbicacion();

    if (!ubicacion) {
        throw new Error('El aula o el espacio seleccionado no existe');
    }
    const profesor = await profesoresModel.readProfesor(dniBD);

    if (!profesor) {
        throw new Error('Profesor no encontrado');
    }


    if (id_aula) {
        const resultAula = await exports.readGuardiasFechaYHoraAula(id_aula, fechaBD, horaInicioBD);

        if (resultAula.length > 0) {
            throw new Error('El aula ya tiene una guardia asignada a esa hora');
        }
        const sql = 'INSERT INTO guardias (fecha, hora_inicio, hora_fin, id_aula, id_espacio, dni, curso) VALUES (?,?,?,?,?,?,?)';

        const [result] = await db.query(sql, [fechaBD, horaInicioBD, hora_fin, id_aula, id_espacio, dniBD, curso]);

        return result;

    } else {

        const sql = 'INSERT INTO guardias (fecha, hora_inicio, hora_fin, id_aula, id_espacio, dni, curso) VALUES (?,?,?,?,?,?,?)';

        const [result] = await db.query(sql, [fechaBD, horaInicioBD, hora_fin, id_aula, id_espacio, dniBD, curso]);

        return result;

    }

};

exports.createGuardiasCurso = async (guardias) => {

    const valores = guardias.map(g => [
        g.fecha,
        g.hora_inicio,
        horasFin[g.hora_inicio],
        g.id_aula || null,
        g.id_espacio || null,
        g.dni,
        g.curso || null
    ]);

    const sql = `
        INSERT INTO guardias
        (fecha, hora_inicio, hora_fin, id_aula, id_espacio, dni, curso)
        VALUES ?
    `;

    const [result] = await db.query(sql, [valores]);

    return result;
};

exports.readGuardias = async () => {

    const sql = 'SELECT g.id_guardia,g.fecha,g.hora_inicio,g.hora_fin,g.dni,g.id_aula,g.id_espacio,p.nombre AS profesor,a.curso AS aula,e.nombre AS espacio FROM guardias g JOIN profesores p ON g.dni = p.dni LEFT JOIN aulas a ON g.id_aula = a.id_aula LEFT JOIN espacios e ON g.id_espacio = e.id_espacio';

    const [result] = await db.query(sql);

    return result;


};

exports.readGuardia = async (id) => {
    if (!id || isNaN(id)) {
        throw new Error('El id es obligatorio');
    }
    const sql = 'SELECT g.id_guardia,g.fecha,g.hora_inicio,g.hora_fin, g.dni,g.id_aula,g.id_espacio,p.nombre AS profesor,a.curso AS aula,e.nombre AS espacio FROM guardias g JOIN profesores p ON g.dni = p.dni LEFT JOIN aulas a ON g.id_aula = a.id_aula LEFT JOIN espacios e ON g.id_espacio = e.id_espacio WHERE id_guardia = ?';

    const [result] = await db.query(sql, [id]);

    return result[0];
}

exports.updateGuardia = async (id, id_aula = null, id_espacio = null, dni, curso = null) => {

    const dniBD = dni.trim();
    if (!id || isNaN(id)) {
        throw new Error('El id es obligatorio');
    }
    if (!dni || dniBD === '') {
        throw new Error('El profesor es obligatorio');
    }

    if (!id_aula && !id_espacio) {
        throw new Error('Se debe proporcionar un aula o un espacio');
    }

    if (id_aula && id_espacio) {
        throw new Error('Se debe proporcionar solo un aula o un espacio');
    }
    if (id_aula && !curso) {
        throw new Error('Se debe proporcionar el curso');
    }

    const guardia = await exports.readGuardia(id);

    if (!guardia) {
        throw new Error('Guardia no encontrada');
    }
    const fechaBD = guardia.fecha;
    const horaInicioBD = guardia.hora_inicio;

    const validarUbicacion = async () => {


        if (id_aula) {

            return await aulasModel.readAula(id_aula);

        } else {

            return await espaciosModel.readEspacio(id_espacio);

        }
    };

    const ubicacion = await validarUbicacion();

    if (!ubicacion) {
        throw new Error('El aula o el espacio seleccionado no existe');
    }
    const profesor = await profesoresModel.readProfesor(dniBD);

    if (!profesor) {
        throw new Error('Profesor no encontrado');
    }

    if (id_aula) {

        const resultAula = await exports.readGuardiasFechaYHoraAulaUpdate(id_aula, fechaBD, horaInicioBD, id);

        if (resultAula.length > 0) {
            throw new Error('El aula ya tiene una guardia asignada a esa hora');
        }

        const sql = 'UPDATE guardias SET id_aula = ?, id_espacio = NULL, dni = ?, curso = ? WHERE id_guardia = ?'

        const [result] = await db.query(sql, [id_aula, dniBD, curso, id]);

        return result;

    }
    else {
        const sql = 'UPDATE guardias SET id_aula = NULL, id_espacio = ?, dni = ?, curso = ? WHERE id_guardia = ?'

        const [result] = await db.query(sql, [id_espacio, dniBD, curso, id]);

        return result;
    }
};

exports.deleteGuardia = async (id) => {
    if (!id || isNaN(id)) {
        throw new Error('El id es obligatorio');
    }
    const borrarIncidencias = 'DELETE FROM incidencias WHERE id_guardia = ?';
    await db.query(borrarIncidencias, [id]);
    const sql = 'DELETE FROM guardias WHERE id_guardia = ?';

    const [result] = await db.query(sql, [id]);

    if (result.affectedRows === 0) {
        throw new Error('Guardia no encontrada');
    }

    return result;
};





exports.readGuardiasFechaYHoraAula = async (id_aula, fecha, hora_inicio) => {

    const sql = 'SELECT * FROM guardias WHERE fecha = ? AND hora_inicio = ? AND id_aula = ?';

    const [result] = await db.query(sql, [fecha, hora_inicio, id_aula]);

    return result;
};

exports.readGuardiasFechaYHoraAulaUpdate = async (id_aula, fecha, hora_inicio, id_guardia) => {

    const sql = 'SELECT * FROM guardias WHERE fecha = ? AND hora_inicio = ? AND id_aula = ? AND id_guardia != ?';

    const [result] = await db.query(sql, [fecha, hora_inicio, id_aula, id_guardia]);

    return result;
};



exports.asignarCursoAutomaticamente = async (fecha, hora_inicio, curso) => {
    console.log(`fecha ${fecha}----hora ${hora_inicio}`);
    const fechaBD = fecha.trim();
    const horaInicioBD = hora_inicio.trim();


    if (!fecha || fechaBD === '' || !regexFecha.test(fechaBD)) {
        throw new Error('La fecha es incorrecta');
    }

    if (!curso) {
        throw new Error('El curso a asignar es obligatorio');
    }

    const fechaDate = new Date(fechaBD);
    const mismaFecha = (f1, f2) => f1.getFullYear() === f2.getFullYear() &&
        f1.getMonth() === f2.getMonth() &&
        f1.getDate() === f2.getDate();

    const esVacaciones = fechasVacaciones.some(f => mismaFecha(f, fechaDate));
    const esFindeSemana = fechaDate.getDay() === 0 || fechaDate.getDay() === 6;
    const enPrimerTrimestre = fechaDate >= fechaInicioCurso && fechaDate <= fechaFinPrimerTrimestre;
    const enSegundoTrimestre = fechaDate >= fechaInicioSegundoTrimestre && fechaDate <= fechaFinSegundoTrimestre;
    const enTercerTrimestre = fechaDate >= fechaInicioTercerTrimestre && fechaDate <= fechaFinCurso;
    const esLectivo = enPrimerTrimestre || enSegundoTrimestre || enTercerTrimestre;

    if (!esLectivo || esVacaciones || esFindeSemana) {
        throw new Error('La fecha proporcionada no es lectiva');
    }

    const horaLectiva = horasInicio.includes(horaInicioBD);
    if (!horaLectiva) {
        throw new Error('La hora de inicio no es lectiva');
    }

    const sql = `SELECT p.dni,
       COALESCE(SUM(
           CASE
               WHEN g.curso LIKE '%ESO%' THEN 3
               WHEN g.curso LIKE '%BACH%' THEN 2
               WHEN g.curso IS NOT NULL THEN 1
               ELSE 0
           END
                ), 0) AS puntos
        FROM (
        SELECT DISTINCT dni
        FROM guardias
        WHERE fecha = ?
        AND hora_inicio = ?
            ) p
        LEFT JOIN guardias g
        ON p.dni = g.dni
        AND g.fecha <= ?
        GROUP BY p.dni
        ORDER BY puntos ASC`;


    const [ordenProfesores] = await db.query(sql, [fechaBD, horaInicioBD, fechaBD]);

    const cursoAsignado = await exports.seleccionarCursoProfesorFechaHora(fechaBD, horaInicioBD);

    let i = 0;
    let enc = false;
    let cursoPendiente = curso;
    let cursoAuxiliar = "";
    const asignaciones = [];
    while (i < ordenProfesores.length && !enc) {

        const cursoProfesor = cursoAsignado.find(c => c.dni === ordenProfesores[i].dni);
        const aulaCursoPendiente = await aulasModel.comprobarAula(cursoPendiente);

        if (!cursoProfesor.curso) {
            await exports.updateGuardia(cursoProfesor.id_guardia, aulaCursoPendiente.id_aula, null, cursoProfesor.dni, cursoPendiente);
            asignaciones.push(
                {
                    id_guardia: cursoProfesor.id_guardia,
                    dni: cursoProfesor.dni
                }
            )
            enc = true;

        } else {

            const nivelCursoPendiente = obtenerNivel(cursoPendiente);
            const nivelCursoProfesor = obtenerNivel(cursoProfesor.curso);



            if (nivelCursoPendiente > nivelCursoProfesor) {
                cursoAuxiliar = cursoProfesor.curso;
                await exports.updateGuardia(cursoProfesor.id_guardia, aulaCursoPendiente.id_aula, null, cursoProfesor.dni, cursoPendiente);
                asignaciones.push(
                    {
                        id_guardia: cursoProfesor.id_guardia,
                        dni: cursoProfesor.dni
                    }
                )
                cursoPendiente = cursoAuxiliar;
            }

            i++;
        }
    }

    return asignaciones;
}

exports.seleccionarCursoProfesorFechaHora = async (fecha, hora) => {

    const sql = 'SELECT curso, dni, id_guardia FROM guardias WHERE hora_inicio = ? AND fecha = ?'

    const [result] = await db.query(sql, [hora, fecha]);

    return result;

}

const obtenerNivel = (curso) => {
    if (curso.includes("ESO")) return 3;

    if (curso.includes("BACH")) return 2;

    return 1;
}

exports.obtenerGuardiasDia = async (fecha) => {
    const fechaBD = fecha.trim();

    if (!fecha || fechaBD === '' || !regexFecha.test(fechaBD)) {
        throw new Error('La fecha es incorrecta');
    }

    const fechaDate = new Date(fechaBD);
    const mismaFecha = (f1, f2) => f1.getFullYear() === f2.getFullYear() &&
        f1.getMonth() === f2.getMonth() &&
        f1.getDate() === f2.getDate();

    const esVacaciones = fechasVacaciones.some(f => mismaFecha(f, fechaDate));
    const esFindeSemana = fechaDate.getDay() === 0 || fechaDate.getDay() === 6;
    const enPrimerTrimestre = fechaDate >= fechaInicioCurso && fechaDate <= fechaFinPrimerTrimestre;
    const enSegundoTrimestre = fechaDate >= fechaInicioSegundoTrimestre && fechaDate <= fechaFinSegundoTrimestre;
    const enTercerTrimestre = fechaDate >= fechaInicioTercerTrimestre && fechaDate <= fechaFinCurso;
    const esLectivo = enPrimerTrimestre || enSegundoTrimestre || enTercerTrimestre;

    if (!esLectivo || esVacaciones || esFindeSemana) {
        throw new Error('La fecha proporcionada no es lectiva');
    }

    const sql = `SELECT
                TIME_FORMAT(g.hora_inicio, '%H:%i') AS hora_inicio,
                g.hora_fin,
                g.fecha,
                p.nombre,
                a.curso AS aula,
                e.nombre AS espacio,
                GROUP_CONCAT(i.incidencia SEPARATOR '\n') AS incidencias
                FROM guardias g
                LEFT JOIN profesores p ON g.dni=p.dni
                LEFT JOIN aulas a ON g.id_aula=a.id_aula
                LEFT JOIN espacios e ON g.id_espacio=e.id_espacio
                LEFT JOIN incidencias i ON g.id_guardia=i.id_guardia
                WHERE g.fecha = ?
                GROUP BY
                g.id_guardia,
                g.hora_inicio,
                g.hora_fin,
                g.fecha,
                p.nombre,
                a.curso,
                e.nombre
                ORDER BY
                g.fecha,
                g.hora_inicio`
    const [result] = await db.query(sql, [fechaBD]);

    return result;

}

exports.obtenerGuardiasPorSemanaMes = async (fechaInicio, fechaFin) => {
    if (!fechaInicio || !fechaFin) {
        throw new Error('La fecha de inicio y fin del tramo elegido es obligatoria');
    }
    const sql = `SELECT
                g.hora_inicio,
                g.hora_fin,
                g.fecha,
                p.nombre,
                a.curso AS aula,
                e.nombre AS espacio,
                GROUP_CONCAT(i.incidencia SEPARATOR '\n') AS incidencias
                FROM guardias g
                LEFT JOIN profesores p ON g.dni=p.dni
                LEFT JOIN aulas a ON g.id_aula=a.id_aula
                LEFT JOIN espacios e ON g.id_espacio=e.id_espacio
                LEFT JOIN incidencias i ON g.id_guardia=i.id_guardia
                WHERE g.fecha BETWEEN ? AND ?
                GROUP BY
                g.id_guardia,
                g.hora_inicio,
                g.hora_fin,
                g.fecha,
                p.nombre,
                a.curso,
                e.nombre
                ORDER BY
                g.fecha,
                g.hora_inicio`;

    const [result] = await db.query(sql, [fechaInicio, fechaFin]);

    console.log(result);

    return result;
}

exports.obtenerGuardiaParaAutoCompletar = async (fecha, horaInicio, dni) => {
    const sql = 'SELECT id_guardia FROM guardias WHERE fecha = ? AND hora_inicio = ? AND dni = ?';

    const [result] = await db.query(sql, [fecha, horaInicio, dni]);

    return result[0];
}

exports.consultarPuntuacion = async (fecha, hora_inicio) => {

    const sql = `SELECT p.dni,
       pr.nombre,
       COALESCE(SUM(
           CASE
               WHEN g.curso LIKE '%ESO%' THEN 3
               WHEN g.curso LIKE '%BACH%' THEN 2
               WHEN g.curso IS NOT NULL THEN 1
               ELSE 0
           END
       ), 0) AS puntos
FROM (
    SELECT DISTINCT dni
    FROM guardias
    WHERE fecha = ?
      AND hora_inicio = ?
) p
JOIN profesores pr
    ON p.dni = pr.dni
LEFT JOIN guardias g
    ON p.dni = g.dni
    AND g.fecha <= ?
GROUP BY p.dni, pr.nombre
ORDER BY puntos ASC`;

    const [result] = await db.query(sql, [fecha, hora_inicio, fecha]);

    return result;


}