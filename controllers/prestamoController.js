const db = require('../config/db');

exports.obtenerPrestamos = async (req, res) => {
  try {
    const sql = `
      SELECT p.id, l.titulo AS libro, u.nombre AS usuario, p.fecha_prestamo, p.fecha_devolucion, p.estado
      FROM prestamos p
      JOIN libros l ON p.libro_id = l.id
      JOIN usuarios u ON p.usuario_id = u.id
      ORDER BY p.id DESC
    `;
    const [filas] = await db.query(sql);
    res.json(filas);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener la lista de préstamos' });
  }
};

exports.registrarPrestamo = async (req, res) => {
  const conexion = await db.getConnection();
  try {
    const { libro_id, usuario_id, fecha_prestamo } = req.body;
    if (!libro_id || !usuario_id || !fecha_prestamo) {
      return res.status(400).json({ mensaje: 'Todos los datos del préstamo son obligatorios' });
    }

    await conexion.beginTransaction();

    const [libros] = await conexion.query('SELECT disponible FROM libros WHERE id = ?', [libro_id]);
    if (libros.length === 0 || !libros[0].disponible) {
      await conexion.rollback();
      return res.status(400).json({ mensaje: 'El libro seleccionado no se encuentra disponible' });
    }

    await conexion.query(
      'INSERT INTO prestamos (libro_id, usuario_id, fecha_prestamo) VALUES (?, ?, ?)',
      [libro_id, usuario_id, fecha_prestamo]
    );

    await conexion.query('UPDATE libros SET disponible = 0 WHERE id = ?', [libro_id]);

    await conexion.commit();
    res.status(201).json({ mensaje: 'Préstamo procesado exitosamente' });
  } catch (error) {
    await conexion.rollback();
    res.status(500).json({ mensaje: 'Error en la transacción del préstamo' });
  } finally {
    conexion.release();
  }
};

exports.devolverPrestamo = async (req, res) => {
  const conexion = await db.getConnection();
  try {
    const { id } = req.params;
    const fechaActual = new Date().toISOString().split('T')[0];

    await conexion.beginTransaction();

    const [prestamos] = await conexion.query('SELECT libro_id, estado FROM prestamos WHERE id = ?', [id]);
    if (prestamos.length === 0 || prestamos[0].estado === 'devuelto') {
      await conexion.rollback();
      return res.status(400).json({ mensaje: 'Registro de préstamo no válido o ya finalizado' });
    }

    const libroId = prestamos[0].libro_id;

    await conexion.query(
      'UPDATE prestamos SET estado = "devuelto", fecha_devolucion = ? WHERE id = ?',
      [fechaActual, id]
    );

    await conexion.query('UPDATE libros SET disponible = 1 WHERE id = ?', [libroId]);

    await conexion.commit();
    res.json({ mensaje: 'Devolución confirmada e inventario actualizado' });
  } catch (error) {
    await conexion.rollback();
    res.status(500).json({ mensaje: 'Error al procesar la devolución' });
  } finally {
    conexion.release();
  }
};