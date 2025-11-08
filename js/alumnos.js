// URL base del backend (ajusta si cambiaste host/puerto/prefijo)
const ESTUDIANTES_URL =
  "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa/estudiantes-service";

const $tbody = document.getElementById("tbody");
const $msg = document.getElementById("msg");

async function listar() {
  try {
    $tbody.innerHTML = `<tr><td colspan="8">Cargando...</td></tr>`;
    const r = await fetch(`${ESTUDIANTES_URL}/`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const json = await r.json();
    const data = Array.isArray(json.data) ? json.data : [];

    if (data.length === 0) {
      $tbody.innerHTML = `<tr><td colspan="8">No hay alumnos registrados</td></tr>`;
      return;
    }

    $tbody.innerHTML = data.map(a => `
      <tr>
        <td>${a.id}</td>
        <td>${a.codigo ?? ""}</td>
        <td>${a.nombre ?? ""}</td>
        <td>${a.correo ?? ""}</td>
        <td>${a.carrera ?? ""}</td>
        <td>${a.ciclo ?? ""}</td>
        <td>${a.estado ?? ""}</td>
        <td>
          <a href="alumnos_form.html?id=${a.id}">✏ Editar</a> |
          <a href="#" data-id="${a.id}" class="btn-del">🗑 Eliminar</a>
        </td>
      </tr>
    `).join("");
  } catch (e) {
    console.error(e);
    $tbody.innerHTML = `<tr><td colspan="8">Error al cargar: ${e.message}</td></tr>`;
  }
}

async function eliminar(id) {
  if (!confirm(`¿Eliminar el alumno ID ${id}?`)) return;
  try {
    const r = await fetch(`${ESTUDIANTES_URL}/${id}`, { method: "DELETE" });
    const json = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(json.message || `HTTP ${r.status}`);
    $msg.textContent = "Alumno eliminado correctamente.";
    listar();
  } catch (e) {
    alert("Error al eliminar: " + e.message);
  }
}

$tbody.addEventListener("click", (ev) => {
  const el = ev.target.closest(".btn-del");
  if (!el) return;
  const id = el.getAttribute("data-id");
  eliminar(id);
});

listar();
