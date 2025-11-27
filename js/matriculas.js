// js/matriculas.js
const MATRICULAS_URL =
  "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa/matriculas-service";

const $tbody = document.getElementById("tbody");
const $msg = document.getElementById("msg");

function fmtFecha(s) {
  try {
    const d = new Date(s);
    if (isNaN(d.getTime())) return s ?? "";
    return d.toLocaleString();
  } catch {
    return s ?? "";
  }
}

function showMsg(type, text) {
  $msg.innerHTML = `<div class="alert alert-${type}" role="alert">${text}</div>`;
}

async function listarMatriculas() {
  try {
    $tbody.innerHTML = `<tr><td colspan="7">Cargando...</td></tr>`;
    const r = await fetch(`${MATRICULAS_URL}/listar`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();

    if (!Array.isArray(data) || data.length === 0) {
      $tbody.innerHTML = `<tr><td colspan="7">No hay matrículas registradas</td></tr>`;
      return;
    }

    $tbody.innerHTML = data
      .map((m) => {
        // Determinar clase de estado
        let estadoClass = '';
        const estado = (m.estado ?? '').toLowerCase();
        
        if (estado === 'activo') {
          estadoClass = 'estado-activo';
        } else if (estado === 'aprobado') {
          estadoClass = 'estado-activo';
        }

        return `
      <tr>
        <td>${m.id}</td>
        <td>${m.estudiante ?? ""}</td>
        <td>${m.ciclo_estudiante ?? ""}</td>
        <td>${m.curso ?? ""}</td>
        <td>${fmtFecha(m.fecha)}</td>
        <td><span class="${estadoClass}">${m.estado ?? ""}</span></td>
        <td>
          <a href="matriculas_editar.html?id=${m.id}" class="btn-editar">Editar</a>
          <a href="#" class="btn-del btn-eliminar" data-id="${m.id}">Eliminar</a>
        </td>
      </tr>`;
      })
      .join("");
  } catch (e) {
    console.error(e);
    $tbody.innerHTML = `<tr><td colspan="7">Error al cargar: ${e.message}</td></tr>`;
  }
}

// Eliminación inline con confirm y recarga
document.addEventListener("click", async (ev) => {
  const el = ev.target.closest(".btn-del");
  if (!el) return;
  ev.preventDefault();

  const id = el.getAttribute("data-id");
  if (!id) return;

  if (!confirm(`¿Estás seguro de eliminar la matrícula ID ${id}?`)) return;

  try {
    const r = await fetch(`${MATRICULAS_URL}/${id}`, { method: "DELETE" });
    const json = await r.json().catch(() => ({}));
    if (!r.ok)
      throw new Error(json.message || json.error || `HTTP ${r.status}`);

    showMsg("success", "Matrícula eliminada correctamente.");
    listarMatriculas(); // refresca la tabla
  } catch (e) {
    showMsg("danger", `Error al eliminar: ${e.message}`);
  }
});

listarMatriculas();