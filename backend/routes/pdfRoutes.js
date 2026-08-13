const express = require('express');

const router = express.Router();

const pdfController = require('../controllers/pdfController');

const {verificarToken} = require('../middlewares/auth');

router.get('/informesDia', verificarToken, pdfController.generarInformeDia);

router.get('/informesIntervalo', verificarToken, pdfController.generarInformeIntervalo);

module.exports = router;

