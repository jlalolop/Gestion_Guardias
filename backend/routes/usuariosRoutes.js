const express = require('express');

const router = express.Router();

const usuariosController = require('../controllers/usuariosController');

router.post('/usuarios', usuariosController.createUsuario);

router.get('/usuarios', usuariosController.readUsuarios);

router.put('/usuarios/:id', usuariosController.updateUsuario);

router.delete('/usuarios/:id', usuariosController.deleteUsuario);

router.get('/usuarios/:correo', usuariosController.readUsuario);

router.post('/login', usuariosController.login);

module.exports = router;