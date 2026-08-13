const db = require('../config/db');

exports.obtenerUsuarios = async (req, res) => {
  try {
    const [filas] = await db.query('SELECT * FROM usuarios ORDER BY id DESC');
    res.json(filas);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener lista de usuarios' });
  }
};

exports.crearUsuario = async (req, res) => {
  try {
    const { nombre, email, telefono } = req.body;
    if (!nombre || !email) {
      return res.status(400).json({ mensaje: 'El nombre y el correo son campos requeridos' });
    }

    await db.query(
      'INSERT INTO usuarios (nombre, email, telefono) VALUES (?, ?, ?)',
      [nombre, email, telefono || null]
    );

    res.status(201).json({ mensaje: 'Usuario registrado exitosamente' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ mensaje: 'El correo electrónico ya existe' });
    }
    res.status(500).json({ mensaje: 'Error al registrar el usuario' });
  }
};