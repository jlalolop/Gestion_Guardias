const db = require('../config/db').promise();
const usuariosModel = require('./usuariosModel');
const dniRegex = /^[0-9]{8}[A-Z]$/;
const correoRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
const nombreRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s-]{2,50}$/;
const XLSX = require("xlsx");

/*
Este metodo es para crear un profesor en la base de datos pero antes de eso validamos los datos y creamos un usuario para 
vincularselo 
*/
exports.createProfesor = async (dni, nombre, correo, ocupacion, usuario) => {

    if (!dni) {
        throw new Error('El dni es obligatorio');
    }
    const dniBD = dni.trim().toUpperCase();
    if (!dniRegex.test(dniBD)) {
        throw new Error('El dni es invalido');
    }

    if (!nombre) {
        throw new Error('El nombre es obligatorio');
    }

    const nombreBD = nombre
        .trim()
        .split(/\s+/)
        .map(p => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
        .join(' ');

    if (!nombreRegex.test(nombreBD)) {
        throw new Error('El nombre es invalido');
    }

    if (!correo) {
        throw new Error('El correo es obligatorio');
    }
    const correoBD = correo.trim().toLowerCase();


    if (!correoRegex.test(correoBD)) {
        throw new Error('El correo es invalido');
    }

    if (!ocupacion || (ocupacion !== 'DIRECTOR' && ocupacion !== 'PROFESOR')) {
        throw new Error('La ocupacion es incorrecta');
    }

    const profesor = await exports.readProfesor(dni);

    if (profesor) {
        throw new Error('El dni ya existe');
    }

    const resultUsuario = await usuariosModel.createUsuario(correoBD, dniBD, ocupacion, usuario);

    const idUsuario = resultUsuario.insertId;

    const sql = 'INSERT INTO profesores (dni, nombre, correo, ocupacion, id_usuario) VALUES (?,?,?,?,?)';

    const [resultProfesor] = await db.query(sql, [dniBD, nombreBD, correoBD, ocupacion, idUsuario]);

    return resultProfesor;


};

/*
Este metodo es para consultar el profesor vinculado al usuario que inicia sesión.
*/
exports.readProfesorUsuario = async (idUsuario) => {

    if (!idUsuario || isNaN(idUsuario)) {
        throw new Error('Profesor no encontrado');
    }

    const sql = 'SELECT * FROM profesores WHERE id_usuario = ?';

    const [result] = await db.query(sql, [idUsuario]);

    if (result.length === 0) {
        return null;
    }

    return result[0];
};

/*
Esta función es para consultar un profesor de la base de datos
*/
exports.readProfesor = async (dni) => {
    if (!dni) {
        throw new Error('Profesor no encontrado');
    }
    const dniBD = dni.trim().toUpperCase();
    if (!dniRegex.test(dniBD)) {
        throw new Error('Profesor no encontrado');
    }

    const sql = 'SELECT * FROM profesores WHERE dni = ?';

    const [result] = await db.query(sql, [dniBD]);


    if (result.length === 0) {
        return null;
    }

    return result[0];

};

/*
Este metodo es para consultar los profesores de la base de datos
*/
exports.readProfesores = async () => {
    const sql = 'SELECT p.nombre , p.dni , p.correo , p.id_usuario, u.usuario, p.ocupacion FROM profesores p, usuarios u WHERE p.id_usuario = u.id_usuario';

    const [result] = await db.query(sql);

    return result
};

/*
Este metodo es para actualizar un profesor en la base de datos, pero antes de esto se validan los datos y se actualiza
tambien el usuario
*/
exports.updateProfesor = async (dni, correo, password, ocupacion) => {

    if (!dni) {
        throw new Error('El dni es obligatorio');
    }
    const dniBD = dni.trim().toUpperCase();
    if (!dniRegex.test(dniBD)) {
        throw new Error('El dni es invalido');
    }

    if (!correo) {
        throw new Error('El correo es obligatorio');
    }
    const correoBD = correo.trim().toLowerCase();
    if (!correoRegex.test(correoBD)) {
        throw new Error('El correo es invalido');
    }

    if (!ocupacion || (ocupacion !== 'DIRECTOR' && ocupacion !== 'PROFESOR')) {
        throw new Error('La ocupacion es incorrecta');
    }

    if (!password || password.length < 8) {
        throw new Error('La contraseña debe tener minimo 8 caracteres');
    }

    const profesor = await exports.readProfesor(dniBD);

    if (!profesor) {
        throw new Error('El profesor no existe');
    }

    const resultUser = await usuariosModel.updateUsuario(profesor.id_usuario, correoBD, password, "PROFESOR");

    const sql = 'UPDATE profesores SET correo = ?, ocupacion = ?  WHERE dni = ?';

    const [result] = await db.query(sql, [correoBD, ocupacion, dniBD]);

    if (result.affectedRows === 0) {
        throw new Error('Profesor no encontrado');
    }

    return result;


};

/*
Este metodo es para eliminar un profesor de la base de datos pero antes se validan los datos y se elimina tambien el usuario
*/
exports.deleteProfesor = async (dni) => {

    if (!dni) {
        throw new Error('El dni es obligatorio');
    }
    const dniBD = dni.trim().toUpperCase();
    if (!dniRegex.test(dniBD)) {
        throw new Error('El dni es invalido');
    }

    const profesor = await exports.readProfesor(dniBD);
    if (!profesor) {
        throw new Error('El profesor no existe');
    }

    const guardias = await exports.comprobarGuardiasProfesor(dniBD);

    if(guardias.length > 0){
        throw new Error('No se puede eliminar al profesor. Tiene guardias asignadas');
    }

    const sql = 'DELETE FROM profesores WHERE dni = ?';

    const [result] = await db.query(sql, [dniBD]);

    if (result.affectedRows === 0) {
        throw new Error('Profesor no encontrado');
    }

    const resultUsuario = await usuariosModel.deleteUsuario(profesor.id_usuario);

    return result;
};

/*
Este metodo es para importar profesores desde un archivo .csv o .xlsx, el formato de columna que lee son de un excel exportado
desde seneca.
*/
exports.importarProfesores = async (archivo) => {

    const workbook = XLSX.read(archivo.buffer);

    const nombreHoja = workbook.SheetNames[0];

    const hoja = workbook.Sheets[nombreHoja];

    const datos = XLSX.utils.sheet_to_json(hoja);

    if (datos.length === 0) {
        throw new Error("El archivo está vacío");
    }

    const columnas = Object.keys(datos[0]);

    const obligatorias = [
        "Empleado/a",
        "DNI/Pasaporte",
        "Usuario IdEA",
        "Cuenta Google/Microsoft"
    ];



    for (const columna of obligatorias) {

        if (!columnas.includes(columna)) {

            throw new Error(`Falta la columna ${columna}`);

        }

    }
    const profesoresCreados = [];
    const errores = [];

    for (const profesor of datos) {
        try {
            const nombreCompleto = profesor["Empleado/a"];

            const partes = nombreCompleto.split(",");

            const apellidos = partes[0].trim();
            const nombre = partes[1].trim();

            const nombreFormateado = `${nombre} ${apellidos}`;

            await exports.createProfesor(
                profesor["DNI/Pasaporte"],
                nombreFormateado,
                profesor["Cuenta Google/Microsoft"],
                "PROFESOR",
                profesor["Usuario IdEA"]
            );

            profesoresCreados.push(profesor.dni);

        } catch (err) {

            errores.push({
                dni: profesor.dni,
                error: err.message
            });

        }
    }
    console.log(errores);
    return {
        insertados: profesoresCreados,
        errores
    };

}

/*
Este metodo se usa en elminar profesor para comprobar que el profesor no tenga guardias asignadas
*/
exports.comprobarGuardiasProfesor = async (dni) => {
    const sql = 'SELECT * FROM guardias WHERE dni = ?';

    const [result] = await db.query(sql, [dni]);

    return result;
}