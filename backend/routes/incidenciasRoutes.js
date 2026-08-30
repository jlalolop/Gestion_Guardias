const express = require('express');

const router = express.Router();

const incidenciasController = require('../controllers/incidenciasController');

const {verificarToken} = require('../middlewares/auth');

router.post('/incidencias', verificarToken, incidenciasController.createIncidencia);

router.get('/incidencias', verificarToken, incidenciasController.readIncidencias);

router.get('/incidencias/:id', verificarToken, incidenciasController.readIncidenciasGuardia);

router.get('/incidencia/:id', verificarToken, incidenciasController.readIncidencia);

router.put('/incidencias/:id', verificarToken, incidenciasController.updateIncidencia);

router.delete('/incidencias/:id', verificarToken, incidenciasController.deleteIncidencia);

/*
Este codigo es para declara las rutas relacionadas con las incidencias, esto se conecta con los metodos del controlador
*/

module.exports = router;

