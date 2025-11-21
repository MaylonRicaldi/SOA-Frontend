// js/reportes_evaluaciones.js
const BASE = "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa";
const REPORTES_URL = `${BASE}/reportes-service`;
const ESTUDIANTES_URL = `${BASE}/estudiantes-service`;

const $alumno = document.getElementById("alumno_id");
const $opcion = document.getElementById("opcion");
const $form = document.getElementById("form-reporte");
const $msg = document.getElementById("msg");
const $tbody = document.getElementById("tbody");
const $card = document.getElementById("card-resultados");

// ⛔ SE QUITAN ESTAS DOS LÍNEAS
// const $btnPromover = document.getElementById("btn-promover");
// const $btnExcepcion = document.getElementById("btn-excepcion");

function setLoadingTable() {
  $card.classList.remove("d-none");
  $tbody.innerHTML = `<tr><td colspan="4">Cargando...</td></tr>`;
}

function renderTabla(data) {
  if (!Array.isArray(data) || data.length === 0) {
    $tbody.innerHTML = `<tr><td colspan="4">Sin resultados</td></tr>`;
    return;
  }
  $tbody.innerHTML = data
    .map(
      (n) => `
    <tr>
      <td>${n.codigo ?? ""}</td>
      <td>${n.curso ?? ""}</td>
      <td>${n.ciclo ?? ""}</td>
      <td>${
        n.nota !== null && n.nota !== undefined
          ? Number(n.nota).toFixed(1)
          : "<span class='text-muted'>Sin nota</span>"
      }</td>
    </tr>
  `
    )
    .join("");
}

async function cargarAlumnos() {
  try {
    $alumno.innerHTML = `<option value="">-- Selecciona --</option>`;
    const r = await fetch(`${REPORTES_URL}/alumnos`);
    const json = await r.json();
    if (!r.ok) throw new Error(json.message || `HTTP ${r.status}`);
    const data = Array.isArray(json.data) ? json.data : [];

    if (data.length === 0) {
      $msg.textContent = "No hay estudiantes registrados.";
      return;
    }
    $alumno.innerHTML += data
      .map(
        (a) =>
          `<option value="${a.id}">${a.nombre} (Ciclo ${
            a.ciclo ?? "-"
          })</option>`
      )
      .join("");
  } catch (e) {
    $msg.textContent = `Error al cargar alumnos: ${e.message}`;
  }
}

$form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  $msg.textContent = "";
  if (!$alumno.value) {
    $msg.textContent = "Selecciona un estudiante.";
    return;
  }

  setLoadingTable();

  try {
    const fd = new FormData($form);
    const r = await fetch(`${REPORTES_URL}/reporte_evaluaciones_json`, {
      method: "POST",
      body: fd,
    });
    const json = await r.json();
    if (!r.ok) throw new Error(json.message || `HTTP ${r.status}`);

    renderTabla(json.data);
    $card.classList.remove("d-none");

    if (json.mensaje) {
      $msg.textContent = json.mensaje;
    } else {
      $msg.textContent = "";
    }
  } catch (e) {
    $tbody.innerHTML = `<tr><td colspan="4">Error: ${e.message}</td></tr>`;
  }
});

// Inicial
cargarAlumnos();
