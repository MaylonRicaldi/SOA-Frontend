// js/alumnos_form.js (ESM)
const ESTUDIANTES_URL =
  "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa/estudiantes-service";

const $title = document.getElementById("title");
const $form = document.getElementById("form-alumno");
const $msg = document.getElementById("msg");

const $codigo = document.getElementById("codigo");
const $nombre = document.getElementById("nombre");
const $correo = document.getElementById("correo");
const $carrera = document.getElementById("carrera");
const $ciclo = document.getElementById("ciclo");
const $estado = document.getElementById("estado");
const $btn = document.getElementById("btn-submit");

const params = new URLSearchParams(location.search);
const id = params.get("id"); // si viene, es edición

// Util: pintar mensajes
function showMsg(type, text) {
  $msg.innerHTML = `
    <div class="alert alert-${type}" role="alert" style="margin-bottom:12px;">
      ${text}
    </div>`;
}

// Cargar alumno por id (como no hay GET /:id, traemos todo y filtramos)
async function loadAlumnoIfEdit() {
  if (!id) return;
  try {
    $title.textContent = "Editar Alumno";
    $btn.textContent = "Actualizar";

    const r = await fetch(`${ESTUDIANTES_URL}/`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const json = await r.json();
    const data = Array.isArray(json.data) ? json.data : [];
    const alumno = data.find(a => String(a.id) === String(id));

    if (!alumno) {
      showMsg("danger", `No se encontró el alumno con ID ${id}.`);
      return;
    }

    // Rellenar
    $codigo.value = alumno.codigo ?? "";
    $nombre.value = alumno.nombre ?? "";
    $correo.value = alumno.correo ?? "";
    $carrera.value = alumno.carrera ?? "Ingeniería de Sistemas";
    $ciclo.value = alumno.ciclo ?? "I";
    $estado.value = alumno.estado ?? "activo";
  } catch (e) {
    console.error(e);
    showMsg("danger", `Error al cargar datos: ${e.message}`);
  }
}

// Validaciones extras en cliente (además de las del backend)
function validateClient() {
  const errors = [];

  if (!$codigo.value.match(/^[0-9]{8}$/)) {
    errors.push("El código debe tener exactamente 8 dígitos.");
  }
  if (!$nombre.value.match(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]+$/)) {
    errors.push("El nombre solo debe contener letras y espacios.");
  }
  // HTML5 valida email, pero agregamos verificación simple
  if (!$correo.checkValidity()) {
    errors.push("El correo electrónico no tiene un formato válido.");
  }

  if (errors.length) {
    showMsg("danger", `<ul style="margin:0;padding-left:20px;">${errors.map(e => `<li>${e}</li>`).join("")}</ul>`);
    return false;
  }
  return true;
}

// Enviar (POST o PUT)
async function onSubmit(ev) {
  ev.preventDefault();
  $msg.innerHTML = "";

  if (!validateClient()) return;

  const payload = {
    codigo: $codigo.value.trim(),
    nombre: $nombre.value.trim(),
    correo: $correo.value.trim(),
    carrera: $carrera.value.trim(),
    ciclo: $ciclo.value.trim(),
    estado: $estado.value.trim(),
  };

  try {
    const url = id ? `${ESTUDIANTES_URL}/${id}` : `${ESTUDIANTES_URL}/`;
    const method = id ? "PUT" : "POST";

    const r = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    // El backend devuelve JSON con status / message
    const json = await r.json().catch(() => ({}));

    if (!r.ok) {
      // Mensaje del backend (ej. "Código duplicado")
      const errText = json.message || `Error ${r.status}`;
      showMsg("danger", errText);
      return;
    }

    // Éxito
    showMsg("success", id ? "Alumno actualizado correctamente." : "Alumno registrado correctamente.");

    // Redirigir a la lista después de un breve delay
    setTimeout(() => (location.href = "alumnos.html"), 800);
  } catch (e) {
    console.error(e);
    showMsg("danger", `No se pudo guardar: ${e.message}`);
  }
}

$form.addEventListener("submit", onSubmit);
loadAlumnoIfEdit();
