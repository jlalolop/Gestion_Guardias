const express = require('express');

const router = express.Router();

const {verificarToken, permitirRoles} = require('../middlewares/auth');

const aulaController = require('../controllers/aulasController');

router.post('/aulas', verificarToken, permitirRoles('ADMIN'), aulaController.createAula);

router.get('/aulas', verificarToken, aulaController.readAulas);

router.get('/aulas/:id', verificarToken, permitirRoles("ADMIN"), aulaController.readAula);

router.put('/aulas/:id', verificarToken, permitirRoles('ADMIN'), aulaController.updateAula);

router.delete('/aulas/:id', verificarToken, permitirRoles('ADMIN'), aulaController.deleteAula);


module.exports = router;
