// URL base del servicio de cursos
const CURSOS_URL =
  "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa/cursos-service";

const $tbody = document.getElementById("tbody");
const $msg = document.getElementById("msg");

async function listarOcultos() {
  try {
    $tbody.innerHTML = `<tr><td colspan="6">Cargando...</td></tr>`;
    const r = await fetch(`${CURSOS_URL}/ocultos`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const json = await r.json();
    const data = Array.isArray(json.data) ? json.data : [];

    if (data.length === 0) {
      $tbody.innerHTML = `<tr><td colspan="6">No hay cursos ocultos</td></tr>`;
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
          <button data-id="${c.id}" class="btn-restore">♻ Restaurar</button>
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

async function restaurar(id) {
  if (!confirm(`¿Restaurar el curso ID ${id}?`)) return;
  try {
    const r = await fetch(`${CURSOS_URL}/${id}/restaurar`, {
      method: "PUT",
    });
    const json = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(json.message || `HTTP ${r.status}`);
    $msg.textContent = "Curso restaurado correctamente.";
    listarOcultos();
  } catch (e) {
    alert("Error al restaurar: " + e.message);
  }
}

$tbody.addEventListener("click", (ev) => {
  const el = ev.target.closest(".btn-restore");
  if (!el) return;
  const id = el.getAttribute("data-id");
  restaurar(id);
});

listarOcultos();
