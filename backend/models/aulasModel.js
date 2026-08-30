const db = require('../config/db').promise();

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

exports.readAulas = async () => {
    const sql = 'SELECT * FROM aulas';

    const [result] = await db.query(sql);

    return result;
};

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

exports.readAula = async (id) => {
    if (!id || isNaN(id)) {
        throw new Error('El id debe ser un número válido');
    }

    const sql = 'SELECT * FROM aulas WHERE id_aula = ?';

    const [result] = await db.query(sql, [id]);

    return result[0];
};

exports.comprobarAula = async (curso) => {
    const sql = 'SELECT * FROM aulas WHERE curso = ?';

    const [result] = await db.query(sql, [curso]);

    return result[0];
};

exports.comprobarAulaUpdate = async (curso, id) => {
    const sql = 'SELECT * FROM aulas WHERE curso = ? AND id_aula != ?';

    const [result] = await db.query(sql, [curso, id]);

    return result[0];
};

exports.comprobarGuardiasAula = async (id) => {
    const sql = 'SELECT * FROM guardias WHERE id_aula = ?'

    const [result] = await db.query(sql, [id]);

    return result;
}