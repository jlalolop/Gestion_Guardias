const db = require('../config/db').promise();

/* 
En este metodo realizamos la consulta a la base de datos para crear un espacio pero antes comprobamos que el
nombre del espacio no sea nulo ni este vacio y que no exista en la base de datos
*/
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
/*
En este metodo realizamos la consulta para obtener los espacios a la base de datos
 */
exports.readEspacios = async () => {
    const sql = 'SELECT * FROM espacios';

    const [result] = await db.query(sql);

    return result;
};

/*En este metodo realizamos la consulta para actualizar un espacio pero antes comprobamos que el nombre no se nulo ni venga vacio
y que el id no sea nulo y que se un numero, tambien comprobamos que el nombre del espacio no exista ya en la base de datos.*/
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

/*
Aqui realizamos la consulta para eliminar un espacio, comprobamos que el id no se nulo y que sea un numero y tambien que
el espacio no tenga asignada ninguna guardia
 */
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

/*
Esta función es para obtener un espacio de la base de datos, comprobamos que el id no sea nulo y que sea un numero.
 */
exports.readEspacio = async (id) => {

    if (!id || isNaN(id)) {
        throw new Error('El id debe ser un numero valido');
    }
    const sql = 'SELECT * FROM espacios WHERE id_espacio = ?'

    const [result] = await db.query(sql, [id]);

    return result[0];
};

/*
Este es el metodo que usamos al crear un espacio para comprobar que no exista ya el mismo nombre en la base de datos
 */
exports.comprobarEspacio = async (nombre) => {
    const sql = 'SELECT * FROM espacios WHERE nombre = ?';

    const [result] = await db.query(sql, [nombre]);

    return result[0];
};

/*
Este es el metodo que usamos al actualizar un espacio para comprobar que no exista ya un espacio con el nombre
introducido
 */
exports.comprobarEspacioUpdate = async (nombre, id) => {
    const sql = 'SELECT * FROM espacios WHERE nombre = ? AND id_espacio != ?';

    const [result] = await db.query(sql, [nombre, id]);

    return result[0];
};

/*
Esta es al función que usamos para consultar si el espacio tiene guardias aignadas
 */
exports.comprobarGuardiasEspacio = async (id) => {
    const sql = 'SELECT * FROM guardias WHERE id_espacio = ?';

    const [result] = await db.query(sql, [id]);

    return result;
}
