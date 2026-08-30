const db = require('../config/db').promise();

exports.createEspacio = async (nombre) => {
    if (!nombre || nombre.trim() === '') {
        throw new Error('El nombre es obligatorio');
    }

    const espacio = await exports.comprobarEspacio(nombre);

    if(espacio){
        throw new Error("El espacio ya existe")
    }

    const sql = 'INSERT INTO espacios (nombre) VALUES (?)';

    const [result] = await db.query(sql, [nombre.trim()])

    return result;
};

exports.readEspacios = async () => {
    const sql = 'SELECT * FROM espacios';

    const [result] = await db.query(sql);

    return result;
};

exports.updateEspacio = async (nombre, id) => {
    if (!nombre || nombre.trim() === '') {
        throw new Error('El nombre es obligatorio');
    }
    if (!id || isNaN(id)) {
        throw new Error('El id debe ser un numero valido');
    }

    const espacio = exports.comprobarEspacioUpdate(nombre, id);

    if(espacio){
        throw new Error("El espacio ya existe")
    }

    const sql = 'UPDATE espacios SET nombre = ? WHERE id_espacio = ?';

    const [result] = await db.query(sql, [nombre.trim(), id]);

    if(result.affectedRows === 0){
        throw new Error("Espacio no encontrado");
    }

    return result;

};

exports.deleteEspacio = async (id) => {
    if (!id || isNaN(id)) {
        throw new Error('El id debe ser un numero valido');
    }

    const guardias = await exports.comprobarGuardiasEspacio(id);

    if(guardias.length > 0){
        
        throw new Error('El espacio no se puede eliminar. Tiene guardias asignadas');
    }
    const sql = 'DELETE FROM espacios WHERE id_espacio = ?'

    const [result] = await db.query(sql, [id]);

    if(result.affectedRows === "0"){
        throw new Error("Espacio no encontrado");
    }

    return result;
};

exports.readEspacio = async (id) => {

    if (!id || isNaN(id)) {
        throw new Error('El id debe ser un numero valido');
    }
    const sql = 'SELECT * FROM espacios WHERE id_espacio = ?'

    const [result] = await db.query(sql, [id]);

    return result[0];
};

exports.comprobarEspacio = async (nombre) => {
    const sql = 'SELECT * FROM espacios WHERE nombre = ?';

    const [result] = await db.query(sql, [nombre]);

    return result[0];
};

exports.comprobarEspacioUpdate = async (nombre, id) => {
    const sql = 'SELECT * FROM espacios WHERE nombre = ? AND id_espacio != ?';

    const [result] = await db.query(sql, [nombre, id]);

    return result[0];
};

exports.comprobarGuardiasEspacio = async (id) => {
    const sql = 'SELECT * FROM guardias WHERE id_espacio = ?';

    const [result] = await db.query(sql, [id]);

    return result;
}
