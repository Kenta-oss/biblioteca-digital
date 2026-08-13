const express = require('express');
const router = express.Router();
const libroController = require('../controllers/libroController');

router.get('/', libroController.obtenerLibros);
router.post('/', libroController.crearLibro);
router.delete('/:id', libroController.eliminarLibro);

module.exports = router;