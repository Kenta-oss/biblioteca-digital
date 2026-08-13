document.addEventListener('DOMContentLoaded', () => {
  cargarLibros();
  cargarUsuarios();
  cargarPrestamos();

  document.getElementById('form-libro').addEventListener('submit', agregarLibro);
  document.getElementById('form-usuario').addEventListener('submit', agregarUsuario);
  document.getElementById('form-prestamo').addEventListener('submit', registrarPrestamo);
  document.getElementById('input-buscar').addEventListener('input', (e) => cargarLibros(e.target.value));

  document.getElementById('fecha_prestamo').value = new Date().toISOString().split('T')[0];
});

async function cargarLibros(query = '') {
  const cont = document.getElementById('lista-libros');
  const selectLibro = document.getElementById('select-libro');
  try {
    const res = await fetch(`/api/libros?q=${encodeURIComponent(query)}`);
    const libros = await res.json();

    if (libros.length === 0) {
      cont.innerHTML = '<p>No se encontraron libros.</p>';
      return;
    }

    cont.innerHTML = libros.map(l => `
      <div class="tarjeta">
        <h4>${l.titulo}</h4>
        <p><strong>Autor:</strong> ${l.autor} | <strong>Categoría:</strong> ${l.categoria}</p>
        <p><strong>ISBN:</strong> ${l.isbn} | <span class="estado ${l.disponible ? '' : 'prestado'}">${l.disponible ? 'Disponible' : 'En préstamo'}</span></p>
        <button class="peligro" onclick="eliminarLibro(${l.id})">Eliminar</button>
      </div>
    `).join('');

    selectLibro.innerHTML = '<option value="">Seleccione un libro...</option>' + 
      libros.filter(l => l.disponible).map(l => `<option value="${l.id}">${l.titulo}</option>`).join('');

  } catch (error) {
    cont.innerHTML = '<p>Error al cargar el catálogo.</p>';
  }
}

async function agregarLibro(e) {
  e.preventDefault();
  const msg = document.getElementById('msg-libro');
  const body = {
    titulo: document.getElementById('titulo').value,
    autor: document.getElementById('autor').value,
    isbn: document.getElementById('isbn').value,
    categoria: document.getElementById('categoria').value
  };

  const res = await fetch('/api/libros', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  msg.textContent = data.mensaje;

  if (res.ok) {
    e.target.reset();
    cargarLibros();
  }
}

async function eliminarLibro(id) {
  if (!confirm('¿Seguro que deseas eliminar este libro?')) return;
  await fetch(`/api/libros/${id}`, { method: 'DELETE' });
  cargarLibros();
}

async function cargarUsuarios() {
  const cont = document.getElementById('lista-usuarios');
  const selectUsuario = document.getElementById('select-usuario');
  try {
    const res = await fetch('/api/usuarios');
    const usuarios = await res.json();

    cont.innerHTML = usuarios.length === 0 ? '<p>No hay lectores registrados.</p>' :
      usuarios.map(u => `
        <div class="tarjeta">
          <h4>${u.nombre}</h4>
          <p><strong>Email:</strong> ${u.email} ${u.telefono ? `| <strong>Tel:</strong> ${u.telefono}` : ''}</p>
        </div>
      `).join('');

    selectUsuario.innerHTML = '<option value="">Seleccione un lector...</option>' + 
      usuarios.map(u => `<option value="${u.id}">${u.nombre}</option>`).join('');

  } catch (error) {
    cont.innerHTML = '<p>Error al cargar usuarios.</p>';
  }
}

async function agregarUsuario(e) {
  e.preventDefault();
  const msg = document.getElementById('msg-usuario');
  const body = {
    nombre: document.getElementById('nombre').value,
    email: document.getElementById('email').value,
    telefono: document.getElementById('telefono').value
  };

  const res = await fetch('/api/usuarios', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  msg.textContent = data.mensaje;

  if (res.ok) {
    e.target.reset();
    cargarUsuarios();
  }
}

async function cargarPrestamos() {
  const cont = document.getElementById('lista-prestamos');
  try {
    const res = await fetch('/api/prestamos');
    const prestamos = await res.json();

    cont.innerHTML = prestamos.length === 0 ? '<p>No existen préstamos registrados.</p>' :
      prestamos.map(p => `
        <div class="tarjeta">
          <h4>${p.libro}</h4>
          <p><strong>Lector:</strong> ${p.usuario}</p>
          <p><strong>Fecha:</strong> ${p.fecha_prestamo.split('T')[0]} | <strong>Estado:</strong> <span class="estado ${p.estado === 'activo' ? 'prestado' : ''}">${p.estado}</span></p>
          ${p.estado === 'activo' ? `<button class="secundario" onclick="devolverLibro(${p.id})">Marcar Devolución</button>` : ''}
        </div>
      `).join('');

  } catch (error) {
    cont.innerHTML = '<p>Error al cargar préstamos.</p>';
  }
}

async function registrarPrestamo(e) {
  e.preventDefault();
  const msg = document.getElementById('msg-prestamo');
  const body = {
    libro_id: document.getElementById('select-libro').value,
    usuario_id: document.getElementById('select-usuario').value,
    fecha_prestamo: document.getElementById('fecha_prestamo').value
  };

  const res = await fetch('/api/prestamos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  msg.textContent = data.mensaje;

  if (res.ok) {
    e.target.reset();
    document.getElementById('fecha_prestamo').value = new Date().toISOString().split('T')[0];
    cargarLibros();
    cargarPrestamos();
  }
}

async function devolverLibro(id) {
  await fetch(`/api/prestamos/${id}/devolver`, { method: 'PUT' });
  cargarLibros();
  cargarPrestamos();
}