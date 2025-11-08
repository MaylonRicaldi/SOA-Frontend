// js/matriculas_editar.js
const BASE = "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa";
const MATRICULAS_URL = `${BASE}/matriculas-service`;
const ESTUDIANTES_URL = `${BASE}/estudiantes-service`;
const CURSOS_URL = `${BASE}/cursos-service`;

const params = new URLSearchParams(location.search);
const id = params.get("id");

const $msg = document.getElementById("msg");
const $form = document.getElementById("form-matricula");
const $alumno = document.getElementById("alumno");
const $curso = document.getElementById("curso");
const $ayudaCiclo = document.getElementById("ayuda-ciclo");
const $idHidden = document.getElementById("id");

let estudiantes = [];
let cursos = [];
let matricula = null;

function showMsg(type, text) {
  $msg.innerHTML = `<div class="alert alert-${type}" role="alert">${text}</div>`;
}
function clearMsg() {
  $msg.innerHTML = "";
}
function option(el, text, value) {
  const o = document.createElement("option");
  o.textContent = text;
  o.value = value;
  el.appendChild(o);
}

async function cargarEstudiantes() {
  const r = await fetch(`${ESTUDIANTES_URL}/`);
  if (!r.ok) throw new Error(`Estudiantes HTTP ${r.status}`);
  const json = await r.json();
  estudiantes = Array.isArray(json.data) ? json.data : [];
  estudiantes
    .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""))
    .forEach((e) =>
      option(
        $alumno,
        `${e.nombre} (${e.carrera ?? ""} - Ciclo ${e.ciclo ?? ""})`,
        e.id
      )
    );
}

async function cargarCursos() {
  const r = await fetch(`${CURSOS_URL}/`);
  if (!r.ok) throw new Error(`Cursos HTTP ${r.status}`);
  const json = await r.json();
  cursos = Array.isArray(json.data) ? json.data : [];
}

async function cargarMatricula() {
  if (!id) throw new Error("ID no especificado.");
  const r = await fetch(`${MATRICULAS_URL}/${id}`);
  const json = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(json.message || json.error || `HTTP ${r.status}`);
  matricula = json.data;
  $idHidden.value = matricula.id;
}

function poblarCursos(estudianteId, preselectId = null) {
  $curso.innerHTML = "";
  option($curso, "Seleccione", "");

  const est = estudiantes.find((e) => String(e.id) === String(estudianteId));
  if (!est) {
    cursos
      .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""))
      .forEach((c) =>
        option($curso, `${c.nombre} (Ciclo ${c.ciclo ?? ""})`, c.id)
      );
    $ayudaCiclo.style.display = "none";
  } else {
    const rom = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
    const toRoman = (n) => {
      const i = parseInt(n, 10);
      return i >= 1 && i <= 10 ? rom[i - 1] : n;
    };
    const cicloEst = (est.ciclo ?? "").toString().toUpperCase();
    const cicloMatch = rom.includes(cicloEst) ? cicloEst : toRoman(cicloEst);

    const filtrados = cursos.filter((c) => {
      const cc = (c.ciclo ?? "").toString().toUpperCase();
      return cc === cicloMatch || !cc; // incluye cursos sin ciclo
    });

    filtrados
      .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""))
      .forEach((c) =>
        option($curso, `${c.nombre} (Ciclo ${c.ciclo ?? ""})`, c.id)
      );

    if (cicloMatch) {
      $ayudaCiclo.textContent = `Ciclo del estudiante: ${cicloMatch}. Mostrando cursos de ese ciclo.`;
      $ayudaCiclo.style.display = "block";
    } else {
      $ayudaCiclo.style.display = "none";
    }
  }

  if (preselectId) $curso.value = String(preselectId);
}

$alumno.addEventListener("change", () => {
  clearMsg();
  const estId = $alumno.value;
  if (!estId) {
    $curso.innerHTML = `<option value="">Seleccione un estudiante primero</option>`;
    $ayudaCiclo.style.display = "none";
    return;
  }
  poblarCursos(estId);
});

async function init() {
  try {
    showMsg("info", "Cargando datos...");
    await Promise.all([cargarEstudiantes(), cargarCursos(), cargarMatricula()]);
    // Preseleccionar estudiante y poblar cursos con filtro
    $alumno.value = String(matricula.estudiante_id);
    poblarCursos(matricula.estudiante_id, matricula.curso_id);
    clearMsg();
  } catch (e) {
    showMsg("danger", `Error al cargar: ${e.message}`);
  }
}

$form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  clearMsg();

  const estudiante_id = $alumno.value;
  const curso_id = $curso.value;

  if (!estudiante_id) return showMsg("warning", "Seleccione un estudiante.");
  if (!curso_id) return showMsg("warning", "Seleccione un curso.");

  try {
    const r = await fetch(`${MATRICULAS_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estudiante_id, curso_id }),
    });
    const json = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = json.message || json.error || `HTTP ${r.status}`;
      if (r.status === 400) return showMsg("warning", `⚠ ${msg}`); // duplicado u otro
      throw new Error(msg);
    }

    showMsg("success", "Matrícula actualizada correctamente.");
    setTimeout(() => (location.href = "matriculas.html"), 800);
  } catch (e) {
    showMsg("danger", `Error al actualizar: ${e.message}`);
  }
});

init();
