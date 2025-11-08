// js/cursos_form.js
const CURSOS_URL =
  "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa/cursos-service";

const $form = document.getElementById("form-curso");
const $msg = document.getElementById("msg");
const $title = document.getElementById("title");
const $btn = document.getElementById("btn-submit");

const $id = document.getElementById("id");
const $prefijo = document.getElementById("prefijo");
const $codigoRestante = document.getElementById("codigo_restante");
const $nombre = document.getElementById("nombre");
const $creditos = document.getElementById("creditos");
const $ciclo = document.getElementById("ciclo");

// ----- Ciclos en números romanos I–X -----
const ciclosRomanos = ["I","II","III","IV","V","VI","VII","VIII","IX","X"];
const toRoman = (n) => {
  const i = parseInt(n, 10);
  return (i >= 1 && i <= 10) ? ciclosRomanos[i - 1] : n;
};

// Evita duplicados y asegura que existan opciones
function ensureCiclosOptions() {
  // Si ya hay más de la opción "Seleccione", no repoblar
  if ($ciclo.options.length > 1) return;
  ciclosRomanos.forEach(roman => {
    const opt = document.createElement("option");
    opt.value = roman;
    opt.textContent = roman;
    $ciclo.appendChild(opt);
  });
}

// Poblar opciones de ciclo (fallback si el HTML no las trae)
ensureCiclosOptions();

const params = new URLSearchParams(location.search);
const id = params.get("id");

function showMsg(type, text) {
  $msg.innerHTML = `<div class="alert alert-${type}" role="alert">${text}</div>`;
}

// Cargar datos del curso (para editar)
async function loadCurso() {
  if (!id) return;
  try {
    $title.textContent = "Editar Curso";
    $btn.textContent = "Actualizar";

    // Asegurar opciones antes de preseleccionar
    ensureCiclosOptions();

    const r = await fetch(`${CURSOS_URL}/`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const json = await r.json();
    const data = Array.isArray(json.data) ? json.data : [];
    const curso = data.find((c) => String(c.id) === String(id));
    if (!curso) {
      showMsg("danger", `No se encontró el curso con ID ${id}.`);
      return;
    }

    // Código
    $id.value = curso.id;
    const prefijo = curso.codigo?.slice(0, 4) || "ASUC";
    const resto = curso.codigo?.slice(4) || "";
    $prefijo.value = prefijo;
    $codigoRestante.value = resto;

    // Nombre y créditos
    $nombre.value = curso.nombre ?? "";
    $creditos.value = curso.creditos ?? "";

    // Ciclo: acepta “I..X” ó “1..10”; normalizamos a romano
    const cicloValue = (curso.ciclo || "").toString().toUpperCase();
    $ciclo.value = ciclosRomanos.includes(cicloValue) ? cicloValue : toRoman(cicloValue);
  } catch (e) {
    showMsg("danger", `Error al cargar datos: ${e.message}`);
  }
}

// Validación simple
function validateForm() {
  if (!$codigoRestante.value.match(/^[0-9]{4}$/)) {
    showMsg("danger", "El código restante debe tener 4 dígitos numéricos.");
    return false;
  }
  if (!$nombre.value.trim()) {
    showMsg("danger", "El nombre del curso es obligatorio.");
    return false;
  }
  if (!$creditos.value || Number($creditos.value) <= 0) {
    showMsg("danger", "Los créditos deben ser un número positivo.");
    return false;
  }
  if (!$ciclo.value) {
    showMsg("danger", "Debe seleccionar un ciclo.");
    return false;
  }
  return true;
}

// Envío (POST o PUT)
async function onSubmit(ev) {
  ev.preventDefault();
  $msg.innerHTML = "";
  if (!validateForm()) return;

  const codigo = `${$prefijo.value}${$codigoRestante.value}`;
  const payload = {
    codigo,
    nombre: $nombre.value.trim(),
    creditos: Number($creditos.value),
    ciclo: $ciclo.value.trim(), // Romano I–X
  };

  const url = id ? `${CURSOS_URL}/${id}` : `${CURSOS_URL}/`;
  const method = id ? "PUT" : "POST";

  try {
    const r = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(json.message || json.error || `HTTP ${r.status}`);

    showMsg("success", id ? "Curso actualizado correctamente." : "Curso registrado correctamente.");
    setTimeout(() => (location.href = "cursos.html"), 800);
  } catch (e) {
    showMsg("danger", `Error al guardar: ${e.message}`);
  }
}

$form.addEventListener("submit", onSubmit);
loadCurso();
