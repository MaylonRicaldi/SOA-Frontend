// URL base del servicio de cursos (ajusta host/puerto si corresponde)
const CURSOS_URL =
  "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa/cursos-service";

const $tbody = document.getElementById("tbody");
const $msg = document.getElementById("msg");

async function listar() {
  try {
    $tbody.innerHTML = `<tr><td colspan="6">Cargando...</td></tr>`;
    const r = await fetch(`${CURSOS_URL}/`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const json = await r.json();
    const data = Array.isArray(json.data) ? json.data : [];

    if (data.length === 0) {
      $tbody.innerHTML = `<tr><td colspan="6">No hay cursos registrados</td></tr>`;
      return;
    }

    $tbody.innerHTML = data
      .map(
        (c) => `
      <tr>
        <td>${c.id}</td>
        <td>${c.codigo ?? ""}</td>
        <td>${c.nombre ?? ""}</td>
        <td>${c.creditos ?? ""}</td>
        <td>${c.ciclo ?? ""}</td>
        <td>
          <a href="cursos_form.html?id=${c.id}">✏ Editar</a> |
          <a href="#" data-id="${c.id}" class="btn-del">🗑 Eliminar</a>
        </td>
      </tr>
    `
      )
      .join("");
  } catch (e) {
    console.error(e);
    $tbody.innerHTML = `<tr><td colspan="6">Error al cargar: ${e.message}</td></tr>`;
  }
}

async function eliminar(id) {
  if (!confirm(`¿Eliminar el curso ID ${id}?`)) return;
  try {
    const r = await fetch(`${CURSOS_URL}/${id}`, { method: "DELETE" });
    const json = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(json.message || `HTTP ${r.status}`);
    $msg.textContent = "Curso eliminado correctamente.";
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
