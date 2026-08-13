const express = require('express');

const router = express.Router();

const {verificarToken} = require('../middlewares/auth');

const espacioController = require('../controllers/espaciosController');

router.post('/espacios', verificarToken, espacioController.createEspacio);

router.get('/espacios', verificarToken, espacioController.readEspacios);

router.get('/espacios/:id', verificarToken, espacioController.readEspacio);

router.put('/espacios/:id', verificarToken, espacioController.updateEspacio);

router.delete('/espacios/:id', verificarToken, espacioController.deleteEspacio);

module.exports = router;