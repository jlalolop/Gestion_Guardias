const express = require('express');

const router = express.Router();

const {verificarToken, permitirRoles} = require('../middlewares/auth');

const espacioController = require('../controllers/espaciosController');

router.post('/espacios', verificarToken, permitirRoles('ADMIN'), espacioController.createEspacio);

router.get('/espacios', verificarToken, espacioController.readEspacios);

router.get('/espacios/:id', verificarToken, permitirRoles('ADMIN'), espacioController.readEspacio);

router.put('/espacios/:id', verificarToken, permitirRoles('ADMIN'), espacioController.updateEspacio);

router.delete('/espacios/:id', verificarToken, permitirRoles('ADMIN'), espacioController.deleteEspacio);

module.exports = router;