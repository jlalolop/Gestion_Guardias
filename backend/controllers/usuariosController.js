const usuariosModel = require('../models/usuariosModel');
const jwt = require('jsonwebtoken');
const SECRET_KEY = process.env.JWT_SECRET;

/*

 */
exports.createUsuario = async (req, res) => {
    try {
        const { correo, password, rol } = req.body;

        if (!correo) {
            return res.status(400).json({ message: 'El correo es obligatorio' });
        }

        if (!password) {
            return res.status(400).json({ message: 'Se debe proporcionar una contraseña' });
        }

        if (!rol) {
            return res.status(400).json({ message: 'El rol es obligatorio' });
        }
        const result = await usuariosModel.createUsuario(correo, password, rol);

        res.json({
            message: 'Usuario Creado',
            id: result.insertId

        });
    } catch (err) {

        if (err.message === 'El usuario ya existe') {
            return res.status(409).json({ message: err.message });
        }
        return res.status(500).json(err);
    }






};

exports.readUsuarios = async (req, res) => {
    try {
        const result = await usuariosModel.readUsuarios();

        res.json(result);
    } catch (err) {
        return res.status(500).json(err);
    }


};

exports.readUsuario = async (req, res) => {
    try {
        const { correo } = req.params;

        if (!correo) {
            return res.status(400).json({ error: 'Correo inválido' });
        }

        const result = await usuariosModel.readUsuario(correo);

        res.json(result);
    } catch (err) {
        if (err.message === 'Usuario no encontrado') {
            return res.status(404).json({ message: err.message });
        }

        return res.status(500).json(err);
    }


};

exports.updateUsuario = async (req, res) => {
    try {
        const { correo, password, rol } = req.body;
        const { id } = req.params;

        if (!correo) {
            return res.status(400).json({ message: 'El correo es obligatorio' });
        }

        if (!password) {
            return res.status(400).json({ message: 'Se debe proporcionar una contraseña' });
        }

        if (!rol) {
            return res.status(400).json({ message: 'El rol es obligatorio' });
        }

        if (!id || isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        await usuariosModel.updateUsuario(id, correo, password, rol);

        res.json({
            message: 'Usuario Actualizado',
        });
    } catch (err) {
        if (err.message === 'Usuario no encontrado') {
            return res.status(404).json({ message: err.message });
        }
        return res.status(500).json(err);
    }

};

exports.deleteUsuario = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({ message: 'ID inválido' });
        }

        await usuariosModel.deleteUsuario(id);


        res.json({
            message: 'Usuario Eliminado',
        });

    } catch (err) {
        if (err.message === 'Usuario no encontrado') {
            return res.status(404).json({ message: err.message });
        }
        return res.status(500).json(err);
    }


};

exports.login = async (req, res) => {
    try {

        const { correo, password } = req.body;

        if (!correo || !password) {
            return res.status(400).json({
                message: "Correo y contraseña son obligatorios"
            });
        }

        const user = await usuariosModel.login(correo, password);

        const token = jwt.sign(
            {
                id: user.id,
                rol: user.rol
            },
            SECRET_KEY,
            { expiresIn: '2h' }
        );

        res.json({
            message: "Login exitoso",
            token,
            user
        });

    } catch (err) {
        if (err.message === 'El usuario o la contraseña son incorrectos') {
            return res.status(401).json({ message: err.message });
        }

        return res.status(500).json(err);
    }

};