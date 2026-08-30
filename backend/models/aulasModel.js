const db = require('../config/db').promise();
/*
Este metodo es para crear un aula en la base de datos, comprobamos que el curso que nos llega desde el controlador no sea nulo
y que no sea un string vacio, realizamos la consulta MySQL correspondiente a la base de datos con los datos para crear el aula,
antes de esto comprobamos que el curso no existiera ya en la base de datos

 */
exports.createAula = async (curso) => {
    if (!curso || curso.trim() === '') {
        throw new Error('El curso es obligatorio');
    }

    const aula = await exports.comprobarAula(curso);

    if (aula) {
        throw new Error('El curso ya existe');
    }

    const sql = 'INSERT INTO aulas (curso) VALUES (?)';

    const [result] = await db.query(sql, [curso.trim()]);

    return result;
};
/*
En este metodo realizamoa la consulta correspondiente a la base de datos para obtener todas las aulas
 */
exports.readAulas = async () => {
    const sql = 'SELECT * FROM aulas';

    const [result] = await db.query(sql);

    return result;
};

/*
En esta funcion realizamos la consulta correspondiente para actualizar el curso del aula, comprobamos
que el curso no sea nulo y no sea un string vacio y tambien comprobamos que el id no sea nulo y que sea un numero, tambien
comprobamos antes de actualizar que el nuevo curso no exista ya en la base de datos
 */
exports.updateAula = async (curso, id) => {
    if (!curso || curso.trim() === '') {
        throw new Error('El curso es obligatorio');
    }

    if (!id || isNaN(id)) {
        throw new Error('El id es obligatorio');
    }

    const aula = await exports.comprobarAulaUpdate(curso, id);

    if (aula) {
        throw new Error('El curso ya existe');
    }

    const sql = 'UPDATE aulas SET curso = ? WHERE id_aula = ?';

    const [result] = await db.query(sql, [curso.trim(), id]);

    if (result.affectedRows === 0) {
        throw new Error('Aula no encontrada');
    }

    return result;
};
/*
Aqui realizamos la consulta correspondiente para eliminar un aula de la base de datos, comprobamos que el id
recbido sea un numero y no nulo, comprobamos que el aula no este asignada a ninguna guardia y si al realizar la consulta no 
se ve afectada ninguna fila devolvemos el error de que no se encontro el aula
 */
exports.deleteAula = async (id) => {
    if (!id || isNaN(id)) {
        throw new Error('El id debe ser un número válido');
    }

    const guardias = await exports.comprobarGuardiasAula(id);

    if(guardias.length > 0){
        throw new Error('El aula no se puede eliminar. Tiene guardias asignadas')
    }

    const sql = 'DELETE FROM aulas WHERE id_aula = ?';

    const [result] = await db.query(sql, [id]);

    if (result.affectedRows === 0) {
        throw new Error('Aula no encontrada');
    }

    return result;
};

/*
En este metodo recibimos un id, comprobamos que no sea nulo y que es un numero, y realizamos la consulta correspondiente 
para obtener el aula con ese id
 */
exports.readAula = async (id) => {
    if (!id || isNaN(id)) {
        throw new Error('El id debe ser un número válido');
    }

    const sql = 'SELECT * FROM aulas WHERE id_aula = ?';

    const [result] = await db.query(sql, [id]);

    return result[0];
};


/*
Este es el metodo que usamos para comprobar si el curso recibido en crear existe ya, por eso no se comprueba 
si es nulo o si es un string vacio, por que en ese metodo se comprueba antes de llamarlo
 */
exports.comprobarAula = async (curso) => {
    const sql = 'SELECT * FROM aulas WHERE curso = ?';

    const [result] = await db.query(sql, [curso]);

    return result[0];
};

/*
Este es el metodo que usamos para comprobar si el curso recibido en actualizar existe ya, por eso no se comprueba 
si es nulo o si es un string vacio, por que en ese metodo se comprueba antes de llamarlo
 */
exports.comprobarAulaUpdate = async (curso, id) => {
    const sql = 'SELECT * FROM aulas WHERE curso = ? AND id_aula != ?';

    const [result] = await db.query(sql, [curso, id]);

    return result[0];
};

/*
Este es el metodo que usamos para comprobar si el aula que queremos eliminar tiene guardias asignadas, por eso mismo 
no se hace la validacion del id por que en ese metodo se realiza antes de llamar a esta funcion.
 */
exports.comprobarGuardiasAula = async (id) => {
    const sql = 'SELECT * FROM guardias WHERE id_aula = ?'

    const [result] = await db.query(sql, [id]);

    return result;
}