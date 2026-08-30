const express = require('express');

const router = express.Router();

const guardiasController = require('../controllers/guardiasController');

const {verificarToken} = require('../middlewares/auth');

router.post('/guardias', verificarToken, guardiasController.createGuardia);

router.post('/curso', verificarToken, guardiasController.createGuardiasCurso);

router.get('/guardias', verificarToken, guardiasController.readGuardias);

router.get('/guardias/:id', verificarToken, guardiasController.readGuardia);

router.get('/guardia/autocompletar', verificarToken, guardiasController.obtenerGuardiaParaAutoCompletar);

router.get('/puntuacion', verificarToken, guardiasController.consultarPutnuacion);

router.put('/guardias/:id', verificarToken, guardiasController.updateGuardia);

router.put('/asignacion-automatica', verificarToken, guardiasController.asignarCursoAutomaticamente);

router.delete('/guardias/:id', verificarToken, guardiasController.deleteGuardia);

module.exports = router;