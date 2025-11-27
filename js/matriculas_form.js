// js/matriculas_form.js
const BASE = "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa";
const ESTUDIANTES_URL = `${BASE}/estudiantes-service`;
const CURSOS_URL = `${BASE}/cursos-service`;
const MATRICULAS_URL = `${BASE}/matriculas-service`;

const $form = document.getElementById("form-matricula");
const $msg = document.getElementById("msg");
const $alumno = document.getElementById("alumno");
const $curso = document.getElementById("curso");
const $ayudaCiclo = document.getElementById("ayuda-ciclo");

let estudiantes = [];
let cursos = [];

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
  const todosEstudiantes = Array.isArray(json.data) ? json.data : [];
  
  // FILTRAR SOLO ESTUDIANTES ACTIVOS
  estudiantes = todosEstudiantes.filter((e) => {
    const estado = (e.estado ?? "").toLowerCase();
    return estado === "activo";
  });

  // Poblar select de alumnos: "Nombre (Carrera - Ciclo X)"
  estudiantes
    .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""))
    .forEach((e) => {
      const txt = `${e.nombre ?? ""} (${e.carrera ?? ""} - Ciclo ${
        e.ciclo ?? ""
      })`;
      option($alumno, txt, e.id);
    });

  // Mensaje si no hay estudiantes activos
  if (estudiantes.length === 0) {
    showMsg("warning", "⚠ No hay estudiantes activos disponibles para matricular.");
  }
}

async function cargarCursos() {
  const r = await fetch(`${CURSOS_URL}/`);
  if (!r.ok) throw new Error(`Cursos HTTP ${r.status}`);
  const json = await r.json();
  cursos = Array.isArray(json.data) ? json.data : [];
}

// Filtra cursos por ciclo del estudiante (si ambos tienen ciclo); si no, muestra todos
function poblarCursosFiltrados(estudianteId) {
  $curso.innerHTML = "";
  option($curso, "Seleccione", "");

  const est = estudiantes.find((e) => String(e.id) === String(estudianteId));
  if (!est) {
    cursos
      .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""))
      .forEach((c) =>
        option($curso, `${c.nombre ?? ""} (Ciclo ${c.ciclo ?? ""})`, c.id)
      );
    $ayudaCiclo.style.display = "none";
    return;
  }

  const cicloEst = (est.ciclo ?? "").toString().toUpperCase();
  if (cicloEst) {
    // Normalizar posibles valores numéricos (1..10) a romanos (I..X)
    const romanos = [
      "I",
      "II",
      "III",
      "IV",
      "V",
      "VI",
      "VII",
      "VIII",
      "IX",
      "X",
    ];
    const toRoman = (n) => {
      const i = parseInt(n, 10);
      return i >= 1 && i <= 10 ? romanos[i - 1] : n;
    };
    const cicloMatch = romanos.includes(cicloEst)
      ? cicloEst
      : toRoman(cicloEst);

    const filtrados = cursos.filter((c) => {
      const cicloCurso = (c.ciclo ?? "").toString().toUpperCase();
      return cicloCurso === cicloMatch || !cicloCurso; // si curso no tiene ciclo, lo mostramos también
    });

    filtrados
      .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""))
      .forEach((c) =>
        option($curso, `${c.nombre ?? ""} (Ciclo ${c.ciclo ?? ""})`, c.id)
      );

    $ayudaCiclo.textContent = `Ciclo del estudiante: ${cicloMatch}. Mostrando cursos de ese ciclo.`;
    $ayudaCiclo.style.display = "block";
  } else {
    // Si el estudiante no tiene ciclo, mostramos todo
    cursos
      .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""))
      .forEach((c) =>
        option($curso, `${c.nombre ?? ""} (Ciclo ${c.ciclo ?? ""})`, c.id)
      );
    $ayudaCiclo.style.display = "none";
  }
}

$alumno.addEventListener("change", () => {
  clearMsg();
  if (!$alumno.value) {
    $curso.innerHTML = `<option value="">Seleccione un estudiante primero</option>`;
    $ayudaCiclo.style.display = "none";
    return;
  }
  poblarCursosFiltrados($alumno.value);
});

async function init() {
  try {
    showMsg("info", "Cargando datos...");
    await Promise.all([cargarEstudiantes(), cargarCursos()]);
    clearMsg();
  } catch (e) {
    showMsg("danger", `Error cargando datos: ${e.message}`);
  }
}

async function onSubmit(ev) {
  ev.preventDefault();
  clearMsg();

  const estudiante_id = $alumno.value;
  const curso_id = $curso.value;

  if (!estudiante_id) return showMsg("warning", "Seleccione un estudiante.");
  if (!curso_id) return showMsg("warning", "Seleccione un curso.");

  try {
    const r = await fetch(`${MATRICULAS_URL}/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estudiante_id, curso_id }),
    });

    const json = await r.json().catch(() => ({}));
    if (!r.ok) {
      // Tu backend devuelve 400 con message si es duplicado
      const msg = json.message || json.error || `HTTP ${r.status}`;
      // Mensaje más amable en caso conocido
      if (r.status === 400) return showMsg("warning", `⚠ ${msg}`);
      throw new Error(msg);
    }

    showMsg("success", "✅ Matrícula registrada correctamente.");
    // Reset liviano
    $curso.innerHTML = `<option value="">Seleccione un estudiante primero</option>`;
    $alumno.value = "";
    $ayudaCiclo.style.display = "none";
  } catch (e) {
    showMsg("danger", `❌ Error al registrar: ${e.message}`);
  }
}

$form.addEventListener("submit", onSubmit);
init();