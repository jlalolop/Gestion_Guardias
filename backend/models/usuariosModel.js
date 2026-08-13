const db = require('../config/db').promise();
const { generateSalt, hashPassword, verifyPassword } = require('./passwordPBKDF2');
const correoRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

exports.createUsuario = async (correo, password, rol, usuario) => {
    if (!correo) {
        throw new Error('El correo es obligatorio');
    }

    const correoBD = correo.toLowerCase();
    if (!correoRegex.test(correoBD)) {
        throw new Error('El formato del correo es invalido');
    }

    if (!password || password.length < 8) {
        throw new Error('La contraseña debe tener minimo 8 caracteres');
    }

    if (rol !== 'ADMIN' && rol !== 'PROFESOR') {
        throw new Error('El rol debe de ser uno de estos valores: (ADMIN, PROFESOR)');
    }

    const user = await exports.readUsuario(correoBD);

    if (user) {
        throw new Error('El usuario ya existe');
    }

    const salt = generateSalt();
    const passwordHash = hashPassword(password, salt);

    const sql = 'INSERT INTO usuarios (correo, passwd_hash, rol, usuario) VALUES (?,?,?,?)';

    const [result] = await db.query(sql, [correoBD, passwordHash, rol, usuario]);


    return result;

};

exports.readUsuarios = async () => {
    const sql = 'SELECT * FROM usuarios';

    const [result] = db.query(sql);

    return result;
};

exports.updateUsuario = async (id, correo, password, rol) => {
    if (!id) {
        throw new Error('El id es obligatorio');
    }

    if (!correo) {
        throw new Error('El correo es obligatorio');
    }

    const usuario = correo.toLowerCase();
    if (!correoRegex.test(usuario)) {
        throw new Error('El formato del correo es invalido');
    }

    if (!password || password.length < 8) {
        throw new Error('La contraseña debe tener minimo 8 caracteres');
    }

    if (rol !== 'ADMIN' && rol !== 'PROFESOR') {
        throw new Error('el rol debe de ser uno de estos tres valores: (ADMIN, PROFESOR)');
    }

    const user = await exports.readUsuario(usuario);

    if (user && user.id_usuario !== id) {
        throw new Error('El usuario ya existe');
    }

    const salt = generateSalt();
    const passwordHash = hashPassword(password, salt);

    const sql = 'UPDATE usuarios SET correo = ?, passwd_hash = ?, rol = ? WHERE id_usuario = ?';

    const [result] = await db.query(sql, [usuario, passwordHash, rol, id]);

    if (result.affectedRows === 0) {
        return callback(new Error('Usuario no encontrado'));
    }

};

exports.deleteUsuario = async (id) => {
    if (!id) {
        throw new Error('El id es obligatorio');
    }

    const sql = 'DELETE FROM usuarios WHERE id_usuario = ?';

    const [result] = await db.query(sql, [id]);

    if (result.affectedRows === 0) {
        throw new Error('Usuario no encontrado');
    }

    return result;
};

exports.readUsuario = async (correo) => {
    if (!correo) {
        throw new Error('El correo es obligatorio');
    }

    const sql = 'SELECT * FROM usuarios WHERE correo = ?';

    const [result] = await db.query(sql, [correo]);

    return result[0];
};

exports.readUsuarioUsuario = async (usuario) => {
    if (!usuario) {
        throw new Error('El usuario es obligatorio');
    }
    
    const sql = 'SELECT * FROM usuarios WHERE usuario = ?';

    const [result] = await db.query(sql, [usuario]);

    return result[0];
};

exports.login = async (correo, password) => {
    if (correoRegex.test(correo)) {
        const user = await exports.readUsuario(correo);

        if (!user) {

            throw new Error('El usuario o la contraseña son incorrectos');
        }

        if (!verifyPassword(password, user.passwd_hash)) {

            throw new Error('El usuario o la contraseña son incorrectos');

        } else {

            const result = {
                id: user.id_usuario,
                correo: user.correo,
                rol: user.rol
            };

            return result;
        }
    } else {
        const user = await exports.readUsuarioUsuario(correo);

        if (!user) {

            throw new Error('El usuario o la contraseña son incorrectos');
        }

        if (!verifyPassword(password, user.passwd_hash)) {

            throw new Error('El usuario o la contraseña son incorrectos');

        } else {

            const result = {
                id: user.id_usuario,
                correo: user.correo,
                rol: user.rol
            };

            return result;
        }
    }
};