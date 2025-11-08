// js/alumnos_editar.js
const ESTUDIANTES_URL =
  "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa/estudiantes-service";

const params = new URLSearchParams(location.search);
const id = params.get("id");

const $id = document.getElementById("id");
const $codigo = document.getElementById("codigo");
const $nombre = document.getElementById("nombre");
const $correo = document.getElementById("correo");
const $carrera = document.getElementById("carrera");
const $ciclo = document.getElementById("ciclo");
const $estado = document.getElementById("estado");
const $form = document.getElementById("form-editar");
const $msg = document.getElementById("msg");

function showMsg(type, text) {
  $msg.innerHTML = `<div class="alert alert-${type}" role="alert">${text}</div>`;
}

// Cargar datos del alumno
async function loadAlumno() {
  if (!id) {
    showMsg("danger", "No se proporcionó un ID válido.");
    return;
  }
  try {
    const r = await fetch(`${ESTUDIANTES_URL}/`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const json = await r.json();
    const data = Array.isArray(json.data) ? json.data : [];
    const alumno = data.find(a => String(a.id) === String(id));

    if (!alumno) {
      showMsg("danger", `No se encontró el alumno con ID ${id}.`);
      return;
    }

    $id.value = alumno.id;
    $codigo.value = alumno.codigo ?? "";
    $nombre.value = alumno.nombre ?? "";
    $correo.value = alumno.correo ?? "";
    $carrera.value = alumno.carrera ?? "";
    $ciclo.value = alumno.ciclo ?? "";
    $estado.value = alumno.estado ?? "activo";
  } catch (e) {
    showMsg("danger", `Error al cargar datos: ${e.message}`);
  }
}

// Guardar cambios
async function guardarCambios(ev) {
  ev.preventDefault();
  $msg.innerHTML = "";

  if (!$codigo.value.match(/^[0-9]{8}$/)) {
    showMsg("danger", "El código debe tener exactamente 8 dígitos.");
    return;
  }
  if (!$nombre.value.match(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]+$/)) {
    showMsg("danger", "El nombre solo debe contener letras y espacios.");
    return;
  }
  if (!$correo.checkValidity()) {
    showMsg("danger", "El correo no tiene un formato válido.");
    return;
  }

  const payload = {
    codigo: $codigo.value.trim(),
    nombre: $nombre.value.trim(),
    correo: $correo.value.trim(),
    carrera: $carrera.value.trim(),
    ciclo: $ciclo.value.trim(),
    estado: $estado.value.trim(),
  };

  try {
    const r = await fetch(`${ESTUDIANTES_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const json = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(json.message || `HTTP ${r.status}`);

    showMsg("success", "Alumno actualizado correctamente.");
    setTimeout(() => (location.href = "alumnos.html"), 1000);
  } catch (e) {
    showMsg("danger", `Error al actualizar: ${e.message}`);
  }
}

$form.addEventListener("submit", guardarCambios);
loadAlumno();
