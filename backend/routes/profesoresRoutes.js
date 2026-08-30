const express = require('express');

const router = express.Router();

const upload = require('../middlewares/upload');

const profesoresController = require('../controllers/profesoresController');

const {verificarToken} = require('../middlewares/auth');

router.post('/profesor', verificarToken, profesoresController.createProfesor);

router.post('/profesores/importar', upload.single('archivo'), verificarToken, profesoresController.importarProfesores);

router.get('/profesores', verificarToken, profesoresController.readProfesores);

router.get('/profesores/:dni', verificarToken, profesoresController.readProfesor);

router.get('/profesor/:idUsuario', verificarToken, profesoresController.readProfesorUsuario);

router.put('/profesores/:dni', verificarToken, profesoresController.updateProfesor);

router.delete('/profesores/:dni', verificarToken, profesoresController.deleteProfesor);

/*
Este codigo es para declarar las rutas relacionadas con los profesores, esto se conecta con los metodos del controlador
*/

module.exports = router;