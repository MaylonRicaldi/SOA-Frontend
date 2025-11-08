// js/evaluaciones_form.js
const BASE_URL =
  "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa/evaluaciones-service";

const $form = document.getElementById("form-eval");
const $msg = document.getElementById("msg");
const $btnBuscar = document.getElementById("btn-buscar");
const $btnSubmit = document.getElementById("btn-submit");

const $codigoEst = document.getElementById("codigo_estudiante");
const $codigoCurso = document.getElementById("codigo_curso");
const $nota = document.getElementById("nota");

function showMsg(type, text) {
  $msg.innerHTML = `<div class="alert alert-${type}" role="alert">${text}</div>`;
}

function clearMsg() {
  $msg.innerHTML = "";
}

function validarCodigoEstudiante(code) {
  // Ajusta si tu formato es distinto
  return typeof code === "string" && code.trim().length >= 4;
}

function validarNota(n) {
  const v = Number(n);
  return !Number.isNaN(v) && v >= 0 && v <= 20;
}

// Buscar cursos por código de estudiante
async function onBuscarCursos() {
  clearMsg();
  const code = $codigoEst.value.trim();
  if (!validarCodigoEstudiante(code)) {
    showMsg("warning", "Ingresa un código de estudiante válido.");
    $codigoCurso.innerHTML = `<option value="">Ingrese un código válido…</option>`;
    $codigoCurso.disabled = true;
    return;
  }

  $codigoCurso.innerHTML = `<option value="">Cargando cursos…</option>`;
  $codigoCurso.disabled = true;

  try {
    const r = await fetch(`${BASE_URL}/cursos/${encodeURIComponent(code)}`);
    const json = await r.json().catch(() => ({}));
    if (!r.ok) {
      throw new Error(json.message || json.error || `HTTP ${r.status}`);
    }

    const cursos = Array.isArray(json.data) ? json.data : [];
    if (cursos.length === 0) {
      $codigoCurso.innerHTML = `<option value="">No se encontraron cursos para este estudiante</option>`;
      $codigoCurso.disabled = true;
      showMsg("warning", "El estudiante no tiene cursos matriculados.");
      return;
    }

    // Poblar select con codigo_curso como value
    $codigoCurso.innerHTML = `<option value="">Seleccione un curso</option>`;
    cursos.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.codigo_curso; // ← value = código del curso
      opt.textContent = `${c.curso} (${c.codigo_curso})`;
      $codigoCurso.appendChild(opt);
    });
    $codigoCurso.disabled = false;
    showMsg(
      "info",
      `Se cargaron ${cursos.length} curso(s) para el estudiante.`
    );
  } catch (e) {
    showMsg("danger", `Error al obtener cursos: ${e.message}`);
    $codigoCurso.innerHTML = `<option value="">Error al cargar cursos</option>`;
    $codigoCurso.disabled = true;
  }
}

// Enviar evaluación (POST)
async function onSubmit(ev) {
  ev.preventDefault();
  clearMsg();

  const codeEst = $codigoEst.value.trim();
  const codeCur = $codigoCurso.value.trim();
  const notaVal = $nota.value.trim();

  if (!validarCodigoEstudiante(codeEst)) {
    showMsg("warning", "Ingresa un código de estudiante válido.");
    return;
  }
  if (!codeCur) {
    showMsg("warning", "Selecciona un curso.");
    return;
  }
  if (!validarNota(notaVal)) {
    showMsg("warning", "Ingresa una nota válida (0 a 20).");
    return;
  }

  const payload = {
    codigo_estudiante: codeEst,
    codigo_curso: codeCur,
    nota: Number(notaVal),
  };

  $btnSubmit.disabled = true;

  try {
    const r = await fetch(`${BASE_URL}/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await r.json().catch(() => ({}));
    if (!r.ok) {
      throw new Error(json.message || json.error || `HTTP ${r.status}`);
    }

    showMsg("success", "✅ Evaluación registrada correctamente.");
    setTimeout(() => (location.href = "evaluaciones.html"), 900);
  } catch (e) {
    showMsg("danger", `Error al guardar evaluación: ${e.message}`);
  } finally {
    $btnSubmit.disabled = false;
  }
}

$btnBuscar.addEventListener("click", onBuscarCursos);
$form.addEventListener("submit", onSubmit);

// UX: Enter en el input de código → buscar
$codigoEst.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter") {
    ev.preventDefault();
    onBuscarCursos();
  }
});
