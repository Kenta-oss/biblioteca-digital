const express = require('express');
const router = express.Router();
const prestamoController = require('../controllers/prestamoController');

router.get('/', prestamoController.obtenerPrestamos);
router.post('/', prestamoController.registrarPrestamo);
router.put('/:id/devolver', prestamoController.devolverPrestamo);

module.exports = router;