// js/evaluaciones.js
const BASE = "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa";
const EVALS_URL = `${BASE}/evaluaciones-service`;
const ESTU_URL = `${BASE}/estudiantes-service`;

const $tbody = document.getElementById("tbody");
const $msg = document.getElementById("msg");
const $fEst = document.getElementById("filtro_est");
const $fCic = document.getElementById("filtro_ciclo");
const $btnLimpiar = document.getElementById("btn_limpiar");

let estudiantes = [];
let evaluaciones = [];

function showMsg(type, text) {
  $msg.innerHTML = `<div class="alert alert-${type}" role="alert">${text}</div>`;
}
function clearMsg() {
  $msg.innerHTML = "";
}

async function cargarEstudiantes() {
  const r = await fetch(`${ESTU_URL}/`);
  if (!r.ok) throw new Error(`Estudiantes HTTP ${r.status}`);
  const json = await r.json();
  estudiantes = Array.isArray(json.data) ? json.data : [];
  estudiantes
    .sort((a, b) => (a.nombre || "").localeCompare(b.nombre || ""))
    .forEach((e) => {
      const opt = document.createElement("option");
      opt.value = e.id;
      opt.textContent = `${e.nombre} (${e.codigo})`;
      $fEst.appendChild(opt);
    });
}

async function cargarEvaluaciones() {
  $tbody.innerHTML = `<tr><td colspan="9">Cargando...</td></tr>`;
  const r = await fetch(`${EVALS_URL}/`);
  const json = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(json.message || json.error || `HTTP ${r.status}`);
  evaluaciones = Array.isArray(json.data) ? json.data : [];
}

function estadoNota(nota) {
  if (nota === null || nota === "" || typeof nota === "undefined") {
    return '<span class="badge-miss">Falta nota</span>';
  }
  const v = Number(nota);
  if (!isFinite(v)) return '<span class="badge-miss">Falta nota</span>';
  return v >= 10.5
    ? '<span class="badge-checked">Aprobado</span>'
    : '<span class="badge-fail">Desaprobado</span>';
}

function renderTabla() {
  const estId = $fEst.value;
  const ciclo = ($fCic.value || "").toUpperCase();

  const rows = evaluaciones.filter((ev) => {
    const byEst = estId ? String(ev.estudiante_id) === String(estId) : true;
    const byCiclo = ciclo
      ? String(ev.ciclo_curso || "").toUpperCase() === ciclo
      : true;
    return byEst && byCiclo;
  });

  if (rows.length === 0) {
    $tbody.innerHTML = `<tr><td colspan="9">No hay evaluaciones registradas</td></tr>`;
    return;
  }

  $tbody.innerHTML = rows
    .map(
      (ev) => `
    <tr>
      <td>${ev.estudiante ?? ""}</td>
      <td>${ev.codigo_estudiante ?? ""}</td>
      <td>${ev.ciclo_estudiante ?? ""}</td>
      <td>${ev.curso ?? ""}</td>
      <td>${ev.codigo_curso ?? ""}</td>
      <td>${ev.ciclo_curso ?? ""}</td>
      <td>${ev.nota ?? ""}</td>
      <td>${estadoNota(ev.nota)}</td>
      <td>
        <a href="./evaluaciones_editar.html?id=${ev.id}" class="btn-editar">Editar</a>
        <a href="./evaluaciones_eliminar.html?id=${ev.id}" class="btn-eliminar">Eliminar</a>
      </td>
    </tr>
  `
    )
    .join("");
}

document.addEventListener("click", async (ev) => {
  const el = ev.target.closest(".btn-del");
  if (!el) return;
  ev.preventDefault();
  const id = el.getAttribute("data-id");
  if (!id) return;

  if (!confirm(`¿Eliminar la evaluación ID ${id}?`)) return;

  try {
    const r = await fetch(`${EVALS_URL}/${id}`, { method: "DELETE" });
    const json = await r.json().catch(() => ({}));
    if (!r.ok)
      throw new Error(json.message || json.error || `HTTP ${r.status}`);
    showMsg("success", "Evaluación eliminada.");
    await cargarEvaluaciones();
    renderTabla();
  } catch (e) {
    showMsg("danger", `Error al eliminar: ${e.message}`);
  }
});

$fEst.addEventListener("change", renderTabla);
$fCic.addEventListener("change", renderTabla);
$btnLimpiar.addEventListener("click", () => {
  $fEst.value = "";
  $fCic.value = "";
  clearMsg();
  renderTabla();
});

(async function init() {
  try {
    showMsg("info", "Cargando datos...");
    await Promise.all([cargarEstudiantes(), cargarEvaluaciones()]);
    clearMsg();
    renderTabla();
  } catch (e) {
    showMsg("danger", `Error al cargar: ${e.message}`);
  }
})();