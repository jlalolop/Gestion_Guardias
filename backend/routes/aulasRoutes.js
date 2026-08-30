const express = require('express');

const router = express.Router();

const {verificarToken, permitirRoles} = require('../middlewares/auth');

const aulaController = require('../controllers/aulasController');

router.post('/aulas', verificarToken, aulaController.createAula);

router.get('/aulas', verificarToken, aulaController.readAulas);

router.get('/aulas/:id', verificarToken, aulaController.readAula);

router.put('/aulas/:id', verificarToken, aulaController.updateAula);

router.delete('/aulas/:id', verificarToken, aulaController.deleteAula);

/*
En este codigo se declaran todas las rutas relacionadas con las aulas, esto se conecta con los metodos del controlador
*/

module.exports = router;
