// js/evaluaciones_editar.js
const BASE_URL =
  "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa/evaluaciones-service";

const params = new URLSearchParams(location.search);
const id = params.get("id");

const $msg = document.getElementById("msg");
const $form = document.getElementById("form");
const $evId = document.getElementById("ev-id");
const $estId = document.getElementById("estudiante_id");
const $curId = document.getElementById("curso_id");
const $nota = document.getElementById("nota");
const $btn = document.getElementById("btn-guardar");

function showMsg(type, text) {
  $msg.innerHTML = `<div class="alert alert-${type}" role="alert">${text}</div>`;
}

async function loadData() {
  if (!id) {
    showMsg("danger", "No se especificó un ID válido en la URL.");
    $btn.disabled = true;
    return;
  }
  $evId.value = id;

  try {
    const r = await fetch(`${BASE_URL}/${id}`);
    const json = await r.json().catch(() => ({}));
    if (!r.ok)
      throw new Error(json.message || json.error || `HTTP ${r.status}`);

    const ev = json.data || {};
    $estId.value = ev.estudiante_id ?? "";
    $curId.value = ev.curso_id ?? "";
    $nota.value = ev.nota ?? "";
  } catch (e) {
    showMsg("danger", `Error al cargar evaluación: ${e.message}`);
    $btn.disabled = true;
  }
}

function validate() {
  const n = parseFloat($nota.value);
  if (isNaN(n) || n < 0 || n > 20) {
    showMsg("danger", "La nota debe ser un número entre 0 y 20.");
    return false;
  }
  return true;
}

async function onSubmit(ev) {
  ev.preventDefault();
  $msg.innerHTML = "";
  if (!validate()) return;

  const payload = {
    estudiante_id: Number($estId.value),
    curso_id: Number($curId.value),
    nota: Number($nota.value),
  };

  try {
    const r = await fetch(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await r.json().catch(() => ({}));
    if (!r.ok)
      throw new Error(json.message || json.error || `HTTP ${r.status}`);

    showMsg("success", "✅ Evaluación actualizada correctamente.");
    setTimeout(() => (location.href = "evaluaciones.html"), 900);
  } catch (e) {
    showMsg("danger", `Error al actualizar: ${e.message}`);
  }
}

$form.addEventListener("submit", onSubmit);
loadData();
