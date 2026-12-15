// Estado de la aplicación
let inventario = [];
let prestamos = [];
let datosCargados = false;

// Elementos del DOM
const listaInventario = document.getElementById('lista-inventario');
const listaPrestamos = document.getElementById('lista-prestamos');
const selectEquipo = document.getElementById('equipo');
const formPrestamo = document.getElementById('form-prestamo');
const inputFiltro = document.getElementById('filtro');
const mensajeError = document.getElementById('mensaje-error');
const avisoCarga = document.getElementById('aviso-carga');

// Cargar inventario desde equipos.json
function cargarInventario() {
  avisoCarga.classList.add('mostrar');
  
  fetch('equipos.json')
    .then(response => {
      if (!response.ok) {
        throw new Error('Error al cargar el inventario: ' + response.status);
      }
      return response.json();
    })
    .then(data => {
      // Limpiar espacios en las claves del JSON
      inventario = data.map(item => ({
        id: parseInt(item.id),
        nombre: item.nombre.trim(),
        total: parseInt(item.total),
        disponibles: parseInt(item.total)
      }));
      datosCargados = true;
      actualizarSelectEquipos();
      renderizarInventario();
      avisoCarga.classList.remove('mostrar');
    })
    .catch(error => {
      mensajeError.textContent = error.message;
      avisoCarga.classList.remove('mostrar');
      datosCargados = false;
    });
}

// Actualizar el select de equipos
function actualizarSelectEquipos() {
  selectEquipo.innerHTML = '<option value="">Selecciona un equipo</option>';
  inventario.forEach(item => {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = `${item.nombre} (${item.disponibles} disponibles)`;
    selectEquipo.appendChild(option);
  });
}

// Renderizar inventario
function renderizarInventario() {
  const filtro = inputFiltro.value.toLowerCase();
  listaInventario.innerHTML = '';
  
  const equiposFiltrados = inventario.filter(item => 
    item.nombre.toLowerCase().includes(filtro)
  );
  
  if (equiposFiltrados.length === 0) {
    listaInventario.innerHTML = '<li>No se encontraron coincidencias</li>';
    return;
  }
  
  equiposFiltrados.forEach(item => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>${item.nombre}</span>
      <span><strong>${item.disponibles}</strong> / ${item.total}</span>
    `;
    listaInventario.appendChild(li);
  });
}

// Validar y registrar préstamo
function registrarPrestamo(event) {
  event.preventDefault();
  mensajeError.textContent = '';
  
  if (!datosCargados) {
    mensajeError.textContent = 'El inventario aún no se ha cargado';
    return;
  }
  
  const alias = document.getElementById('alias').value.trim();
  const equipoId = parseInt(selectEquipo.value);
  const cantidad = parseInt(document.getElementById('cantidad').value);
  
  // Validaciones
  if (!alias) {
    mensajeError.textContent = 'El alias no puede estar vacío';
    return;
  }
  
  if (!equipoId) {
    mensajeError.textContent = 'Debes seleccionar un equipo';
    return;
  }
  
  if (isNaN(cantidad) || cantidad < 1) {
    mensajeError.textContent = 'La cantidad debe ser un número mayor a 0';
    return;
  }
  
  if (!Number.isInteger(cantidad)) {
    mensajeError.textContent = 'La cantidad debe ser un número entero';
    return;
  }
  
  const equipo = inventario.find(item => item.id === equipoId);
  
  if (cantidad > equipo.disponibles) {
    mensajeError.textContent = `Solo hay ${equipo.disponibles} unidades disponibles`;
    return;
  }
  
  // Registrar préstamo
  const prestamo = {
    id: Date.now(),
    alias: alias,
    equipoId: equipoId,
    equipoNombre: equipo.nombre,
    cantidad: cantidad
  };
  
  prestamos.push(prestamo);
  equipo.disponibles -= cantidad;
  
  // Limpiar formulario
  formPrestamo.reset();
  actualizarSelectEquipos();
  renderizarInventario();
  renderizarPrestamos();
}

// Renderizar préstamos activos
function renderizarPrestamos() {
  listaPrestamos.innerHTML = '';
  
  if (prestamos.length === 0) {
    listaPrestamos.innerHTML = '<li>No hay préstamos activos</li>';
    return;
  }
  
  prestamos.forEach(prestamo => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>${prestamo.alias} - ${prestamo.equipoNombre} (${prestamo.cantidad})</span>
      <button class="btn-devolver" data-id="${prestamo.id}">Devolver</button>
    `;
    listaPrestamos.appendChild(li);
  });
}

// Devolver préstamo
function devolverPrestamo(event) {
  if (event.target.classList.contains('btn-devolver')) {
    const prestamoId = parseInt(event.target.dataset.id);
    const prestamoIndex = prestamos.findIndex(p => p.id === prestamoId);
    
    if (prestamoIndex !== -1) {
      const prestamo = prestamos[prestamoIndex];
      const equipo = inventario.find(item => item.id === prestamo.equipoId);
      
      // Restaurar disponibilidad
      equipo.disponibles += prestamo.cantidad;
      
      // Eliminar préstamo
      prestamos.splice(prestamoIndex, 1);
      
      actualizarSelectEquipos();
      renderizarInventario();
      renderizarPrestamos();
    }
  }
}

// Event listeners
formPrestamo.addEventListener('submit', registrarPrestamo);
listaPrestamos.addEventListener('click', devolverPrestamo);
inputFiltro.addEventListener('input', renderizarInventario);

// Inicializar
cargarInventario();