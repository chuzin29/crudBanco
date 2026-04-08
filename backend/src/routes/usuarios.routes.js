const express = require('express');
const router = express.Router();
const controller = require('../controllers/usuarios.controller');

// Rutas
router.post('/registro', controller.registro);
router.post('/login', controller.login);
router.get('/usuario/:id', controller.obtenerUsuario);
router.post('/depositar', controller.depositar);
router.post('/retirar', controller.retirar);

router.get('/admin/usuarios', controller.obtenerTodos);
router.put('/admin/usuario/:id', controller.editar);
router.delete('/admin/usuario/:id', controller.eliminar);

module.exports = router;
