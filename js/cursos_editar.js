// js/cursos_editar.js
const CURSOS_URL =
  "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa/cursos-service";

const $form = document.getElementById("form-editar");
const $msg = document.getElementById("msg");
const $id = document.getElementById("id");
const $codigo = document.getElementById("codigo");
const $nombre = document.getElementById("nombre");
const $creditos = document.getElementById("creditos");
const $ciclo = document.getElementById("ciclo");

const params = new URLSearchParams(location.search);
const id = params.get("id");

function showMsg(type, text) {
  $msg.innerHTML = `<div class="alert alert-${type}" role="alert">${text}</div>`;
}

// Cargar datos del curso desde el backend
async function loadCurso() {
  try {
    const r = await fetch(`${CURSOS_URL}/`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const json = await r.json();
    const data = Array.isArray(json.data) ? json.data : [];
    const curso = data.find((c) => String(c.id) === String(id));
    if (!curso) {
      showMsg("danger", `No se encontró el curso con ID ${id}.`);
      $form.querySelector("button").disabled = true;
      return;
    }

    $id.value = curso.id;
    $codigo.value = curso.codigo ?? "";
    $nombre.value = curso.nombre ?? "";
    $creditos.value = curso.creditos ?? "";
    $ciclo.value = curso.ciclo ?? "";
  } catch (e) {
    showMsg("danger", `Error al cargar datos: ${e.message}`);
  }
}

// Actualizar curso con PUT
async function onSubmit(ev) {
  ev.preventDefault();
  $msg.innerHTML = "";

  if (!$nombre.value.trim())
    return showMsg("danger", "El nombre es obligatorio.");
  if (!$creditos.value || $creditos.value <= 0)
    return showMsg("danger", "Los créditos deben ser positivos.");
  if (!$ciclo.value) return showMsg("danger", "Debe seleccionar un ciclo.");

  const payload = {
    codigo: $codigo.value,
    nombre: $nombre.value.trim(),
    creditos: Number($creditos.value),
    ciclo: $ciclo.value,
  };

  try {
    const r = await fetch(`${CURSOS_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await r.json().catch(() => ({}));
    if (!r.ok)
      throw new Error(json.message || json.error || `HTTP ${r.status}`);

    showMsg("success", "Curso actualizado correctamente.");
    setTimeout(() => (location.href = "cursos.html"), 800);
  } catch (e) {
    showMsg("danger", `Error al guardar cambios: ${e.message}`);
  }
}

$form.addEventListener("submit", onSubmit);
loadCurso();
