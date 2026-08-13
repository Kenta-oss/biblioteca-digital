const db = require('../config/db');

exports.obtenerLibros = async (req, res) => {
  try {
    const { q } = req.query;
    let sql = 'SELECT * FROM libros';
    let params = [];

    if (q) {
      sql += ' WHERE titulo LIKE ? OR autor LIKE ? OR isbn LIKE ? OR categoria LIKE ?';
      const termino = `%${q}%`;
      params = [termino, termino, termino, termino];
    }

    sql += ' ORDER BY id DESC';
    const [filas] = await db.query(sql, params);
    res.json(filas);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error interno al consultar el catálogo de libros' });
  }
};

exports.crearLibro = async (req, res) => {
  try {
    const { titulo, autor, isbn, categoria } = req.body;
    if (!titulo || !autor || !isbn || !categoria) {
      return res.status(400).json({ mensaje: 'Todos los campos son obligatorios' });
    }

    await db.query(
      'INSERT INTO libros (titulo, autor, isbn, categoria) VALUES (?, ?, ?, ?)',
      [titulo, autor, isbn, categoria]
    );

    res.status(201).json({ mensaje: 'Libro registrado exitosamente' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ mensaje: 'El ISBN especificado ya está registrado' });
    }
    res.status(500).json({ mensaje: 'Error al registrar el libro' });
  }
};

exports.eliminarLibro = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM libros WHERE id = ?', [id]);
    res.json({ mensaje: 'Libro eliminado del catálogo' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar el libro' });
  }
};