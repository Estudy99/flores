const SUPABASE_URL = 'https://urxttuqtvnkomhxsfczw.supabase.co';
const SUPABASE_CLAVE = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVyeHR0dXF0dm5rb21oeHNmY3p3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNjczOTgsImV4cCI6MjExMTc0MzM5OH0.EJqwfFiZ37ded-K0xbJenbPN6z73es5ru_hrAB-EhHs';

const { createClient } = window.supabase;
const clienteDB = createClient(SUPABASE_URL, SUPABASE_CLAVE);

// Elementos del DOM
const form = document.getElementById('formflor');
const idflor = document.getElementById('idflor');
const nombre = document.getElementById('nombre');
const descripcion = document.getElementById('descripcion');
const costo = document.getElementById('costo');
const imagen = document.getElementById('imagen');
const buscador = document.getElementById('buscador');
const lista = document.getElementById('listaflor');
const btnCancelar = document.getElementById('btnCancelar');

let todasLasFlores = [];

document.addEventListener('DOMContentLoaded', cargarFlores);
buscador.addEventListener('input', filtrarFlores);
form.addEventListener('submit', guardarFlor);
btnCancelar.addEventListener('click', cancelarEdicion);

// Escapar texto para evitar XSS
function esc(s) {
  const d = document.createElement('div');
  d.textContent = s ?? '';
  return d.innerHTML;
}

// Obtener flores de la base de datos
async function cargarFlores() {
  const { data, error } = await clienteDB
    .from('flor')
    .select('*')
    .order('nombre');

  if (error) return console.error('Error:', error);

  todasLasFlores = data;
  mostrarFlores(data);
}

// Mostrar flores en pantalla
function mostrarFlores(flores) {
  lista.innerHTML = '';

  if (flores.length === 0) {
    lista.innerHTML = '<p style="text-align:center;color:#888;padding:20px;">No se encontraron flores</p>';
    return;
  }

  flores.forEach(flor => {
    const tarjeta = document.createElement('div');
    tarjeta.className = 'flor-tarjeta';
    tarjeta.innerHTML = `
      <img src="${esc(flor.imagen)}" alt="${esc(flor.nombre)}" class="flor-imagen" style="max-width:150px;">
      <div class="flor-info">
        <div class="flor-nombre"><strong>${esc(flor.nombre)}</strong></div>
        <div class="flor-precio">$${parseFloat(flor.costo).toFixed(2)}</div>
        <p>${esc(flor.descripcion) || 'Sin descripción'}</p>
        <div class="flor-acciones">
          <button type="button" class="btn-editar" data-id="${flor.id}">Editar</button>
          <button type="button" class="btn-eliminar" data-id="${flor.id}">Eliminar</button>
        </div>
      </div>
      <hr>
    `;
    lista.appendChild(tarjeta);
  });

  document.querySelectorAll('.btn-editar').forEach(b =>
    b.addEventListener('click', () => editarFlor(b.dataset.id)));
  document.querySelectorAll('.btn-eliminar').forEach(b =>
    b.addEventListener('click', () => eliminarFlor(b.dataset.id)));
}

// Filtrar por búsqueda
function filtrarFlores() {
  const texto = buscador.value.toLowerCase();
  const filtradas = todasLasFlores.filter(f =>
    f.nombre.toLowerCase().includes(texto) ||
    (f.descripcion && f.descripcion.toLowerCase().includes(texto))
  );
  mostrarFlores(filtradas);
}

// Guardar: crear o actualizar
async function guardarFlor(e) {
  e.preventDefault();

  const datos = {
    nombre: nombre.value.trim(),
    descripcion: descripcion.value.trim(),
    costo: parseFloat(costo.value),
    imagen: imagen.value.trim()
  };

  if (idflor.value) {
    const { error } = await clienteDB
      .from('flor')
      .update(datos)
      .eq('id', idflor.value);
    if (error) return alert('Error al editar: ' + error.message);
  } else {
    const { error } = await clienteDB.from('flor').insert([datos]);
    if (error) return alert('Error al guardar: ' + error.message);
  }

  form.reset();
  idflor.value = '';
  btnCancelar.style.display = 'none';
  cargarFlores();
}

// Cargar datos en formulario para editar
async function editarFlor(id) {
  const { data, error } = await clienteDB
    .from('flor')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return console.error('Error al cargar edición:', error);

  idflor.value = data.id;
  nombre.value = data.nombre;
  descripcion.value = data.descripcion || '';
  costo.value = data.costo;
  imagen.value = data.imagen || '';
  btnCancelar.style.display = 'inline-block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Cancelar edición
function cancelarEdicion() {
  form.reset();
  idflor.value = '';
  btnCancelar.style.display = 'none';
}

// Eliminar flor
async function eliminarFlor(id) {
  if (!confirm('¿Seguro que quieres eliminar esta flor?')) return;

  const { error } = await clienteDB
    .from('flor')
    .delete()
    .eq('id', id);

  if (error) alert('Error al eliminar: ' + error.message);
  else cargarFlores();
}