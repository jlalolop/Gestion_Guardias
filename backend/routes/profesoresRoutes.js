const express = require('express');

const router = express.Router();

const upload = require('../middlewares/upload');

const profesoresController = require('../controllers/profesoresController');

router.post('/profesores', profesoresController.createProfesor);

router.post('/profesores/importar', upload.single('archivo'), profesoresController.importarProfesores);

router.get('/profesores', profesoresController.readProfesores);

router.get('/profesores/:dni', profesoresController.readProfesor);

router.get('/profesor/:idUsuario', profesoresController.readProfesorUsuario);

router.put('/profesores/:dni', profesoresController.updateProfesor);

router.delete('/profesores/:dni', profesoresController.deleteProfesor);

module.exports = router;