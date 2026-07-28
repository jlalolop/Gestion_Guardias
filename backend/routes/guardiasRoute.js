const express = require('express');

const router = express.Router();

const guardiasController = require('../controllers/guardiasController');

router.post('/guardias', guardiasController.createGuardia);

router.get('/guardias', guardiasController.readGuardias);

router.get('/guardias/:id', guardiasController.readGuardia);

router.put('/guardias/:id', guardiasController.updateGuardia);

router.put('/asignacion-automatica', guardiasController.asignarCursoAutomaticamente);

router.delete('/guardias/:id', guardiasController.deleteGuardia);

module.exports = router;