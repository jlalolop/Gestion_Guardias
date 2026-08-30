const express = require('express');

const router = express.Router();

const usuariosController = require('../controllers/usuariosController');

const {verificarToken} = require('../middlewares/auth');

router.post('/usuarios', verificarToken, usuariosController.createUsuario);

router.get('/usuarios', verificarToken, usuariosController.readUsuarios);

router.put('/usuarios/:id', verificarToken, usuariosController.updateUsuario);

router.delete('/usuarios/:id', verificarToken, usuariosController.deleteUsuario);

router.get('/usuarios/:correo', verificarToken, usuariosController.readUsuario);

router.post('/login', usuariosController.login);

/*
Este codigo es para declarar las rutas relacionadas con los usuarios, esto se conecta con los metodos del controlador
*/

module.exports = router;