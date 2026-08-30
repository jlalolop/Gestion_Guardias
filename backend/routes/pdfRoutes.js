const express = require('express');

const router = express.Router();

const pdfController = require('../controllers/pdfController');

const {verificarToken} = require('../middlewares/auth');

router.get('/informesDia', verificarToken, pdfController.generarInformeDia);

router.get('/informesIntervalo', verificarToken, pdfController.generarInformeIntervalo);

/*
Este codigo es para declarar las rutas relacionadas con la generacion de los informes, esto se conecta con los metodos del controlador
*/

module.exports = router;

