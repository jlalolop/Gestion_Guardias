const express = require('express');

const router = express.Router();

const incidenciasController = require('../controllers/incidenciasController');

router.post('/incidencias', incidenciasController.createIncidencia);

router.get('/incidencias', incidenciasController.readIncidencias);

router.get('/incidencias/:id', incidenciasController.readIncidenciasGuardia);

router.get('/incidencia/:id', incidenciasController.readIncidencia);

router.put('/incidencias/:id', incidenciasController.updateIncidencia);

router.delete('/incidencias/:id', incidenciasController.deleteIncidencia);

module.exports = router;

