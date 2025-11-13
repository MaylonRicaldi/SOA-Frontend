// OJO: aquí va el backend Flask, NO Apache
const API_BASE = "http://127.0.0.1:5000/api/v1/continental.edu.pe/soa";

const formBusqueda = document.getElementById("formBusqueda");
const codigoEstudianteInput = document.getElementById("codigoEstudiante");
const alertContainer = document.getElementById("alertContainer");

const estudianteCard = document.getElementById("estudianteCard");
const estNombre = document.getElementById("estNombre");
const estCodigo = document.getElementById("estCodigo");
const estCarrera = document.getElementById("estCarrera");
const estCiclo = document.getElementById("estCiclo");
const estEstado = document.getElementById("estEstado");

const evaluacionesCard = document.getElementById("evaluacionesCard");
const tablaEvaluaciones = document.getElementById("tablaEvaluaciones");

const promocionCard = document.getElementById("promocionCard");
const mensajePromocion = document.getElementById("mensajePromocion");
const btnPromover = document.getElementById("btnPromover");

let estudianteActual = null;
let puedePromover = false;

function mostrarAlerta(mensaje, tipo = "danger") {
  alertContainer.innerHTML = `
    <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
      ${mensaje}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `;
}

function limpiarUI() {
  alertContainer.innerHTML = "";
  estudianteCard.classList.add("d-none");
  evaluacionesCard.classList.add("d-none");
  promocionCard.classList.add("d-none");
  tablaEvaluaciones.innerHTML = "";
  mensajePromocion.textContent = "";
  btnPromover.disabled = true;
  estudianteActual = null;
  puedePromover = false;
}

// ===========================================
// Pintar tabla a partir de cursos (promover-service/cursos)
// y devolver flags para la regla de promoción.
// Regla:
//   - tieneAprobado = al menos un curso APROBADO
//   - tieneSinNota  = al menos un curso SIN_NOTA
// ===========================================
function pintarTablaCursosParaPromocion(cursos) {
  tablaEvaluaciones.innerHTML = "";

  let tieneAprobado = false;
  let tieneSinNota = false;

  cursos.forEach((item) => {
    const nota = item.nota;
    const estado = item.estado || "SIN_NOTA";

    if (estado === "APROBADO") tieneAprobado = true;
    if (estado === "SIN_NOTA") tieneSinNota = true;

    let badgeClass = "badge-sin-nota";
    if (estado === "APROBADO") badgeClass = "badge-aprobado";
    if (estado === "DESAPROBADO") badgeClass = "badge-desaprobado";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.curso}</td>
      <td>${item.codigo_curso}</td>
      <td>${item.ciclo_curso || "-"}</td>
      <td>${nota == null ? "-" : Number(nota).toFixed(2)}</td>
      <td><span class="badge ${badgeClass}">${estado}</span></td>
    `;
    tablaEvaluaciones.appendChild(tr);
  });

  evaluacionesCard.classList.remove("d-none");

  return { tieneAprobado, tieneSinNota };
}

// ===========================================
// Pintar tabla usando detalle de promover-service
// después de intentar promover (POST).
// Solo redibuja, ya no calcula reglas.
// ===========================================
function pintarTablaEvaluacionesDesdePromoverService(detalle) {
  tablaEvaluaciones.innerHTML = "";
  detalle.forEach((item) => {
    const nota = item.nota;
    const estado = item.estado || "SIN_NOTA";
    let badgeClass = "badge-sin-nota";
    if (estado === "APROBADO") badgeClass = "badge-aprobado";
    if (estado === "DESAPROBADO") badgeClass = "badge-desaprobado";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.curso}</td>
      <td>${item.codigo_curso}</td>
      <td>${item.ciclo_curso || "-"}</td>
      <td>${nota == null ? "-" : Number(nota).toFixed(2)}</td>
      <td><span class="badge ${badgeClass}">${estado}</span></td>
    `;
    tablaEvaluaciones.appendChild(tr);
  });
  evaluacionesCard.classList.remove("d-none");
}

// =========================
// Buscar estudiante + cursos (para promoción)
// =========================
formBusqueda.addEventListener("submit", async (e) => {
  e.preventDefault();
  limpiarUI();

  const codigo = codigoEstudianteInput.value.trim();
  if (!codigo) {
    mostrarAlerta("Ingresa un código de estudiante.", "warning");
    return;
  }

  try {
    console.log("🔎 Buscando estudiante:", codigo);

    // 1) Estudiante por código
    const resEst = await fetch(
      `${API_BASE}/estudiantes-service/codigo/${codigo}`
    );
    console.log("📡 Res estudiantes:", resEst.status);

    if (!resEst.ok) {
      mostrarAlerta(
        `Estudiante no encontrado. (HTTP ${resEst.status})`,
        "warning"
      );
      return;
    }
    const dataEst = await resEst.json();
    console.log("📦 Data estudiante:", dataEst);

    if (dataEst.status !== "success") {
      mostrarAlerta(
        dataEst.message || "Error al obtener estudiante.",
        "danger"
      );
      return;
    }

    estudianteActual = dataEst.data;

    estNombre.textContent = estudianteActual.nombre;
    estCodigo.textContent = estudianteActual.codigo;
    estCarrera.textContent = estudianteActual.carrera || "-";
    estCiclo.textContent = estudianteActual.ciclo || "-";
    estEstado.textContent = estudianteActual.estado || "-";
    estudianteCard.classList.remove("d-none");

    // 2) Cursos + notas/estados desde promover-service/cursos
    const resCursos = await fetch(
      `${API_BASE}/promover-service/cursos/${estudianteActual.codigo}`
    );
    console.log("📡 Res cursos:", resCursos.status);

    if (!resCursos.ok) {
      mostrarAlerta(
        `No se pudieron obtener los cursos matriculados. (HTTP ${resCursos.status})`,
        "danger"
      );
      return;
    }

    const dataCursos = await resCursos.json();
    console.log("📦 Data cursos:", dataCursos);

    if (dataCursos.status !== "success") {
      mostrarAlerta(
        dataCursos.message || "Error al obtener los cursos matriculados.",
        "danger"
      );
      return;
    }

    const cursos = dataCursos.data || [];

    if (cursos.length === 0) {
      // No tiene matrículas
      evaluacionesCard.classList.remove("d-none");
      promocionCard.classList.remove("d-none");
      mensajePromocion.textContent =
        "El estudiante no tiene matrículas registradas. No puede ser promovido.";
      btnPromover.disabled = true;
      puedePromover = false;

      mostrarAlerta(
        "Este estudiante no tiene cursos matriculados.",
        "info"
      );
      return;
    }

    // Pintar tabla y calcular reglas
    const { tieneAprobado, tieneSinNota } =
      pintarTablaCursosParaPromocion(cursos);

    promocionCard.classList.remove("d-none");

    // REGLA:
    //  - NO puede promoverse si tiene cursos SIN_NOTA
    //  - NO puede promoverse si no tiene al menos un curso APROBADO
    if (tieneSinNota) {
      mensajePromocion.innerHTML = `
        El estudiante tiene cursos <strong>sin calificar</strong>. No puede ser promovido hasta que se registren todas las notas.<br>
        <a href="http://localhost/SOA-Frontend/evaluaciones_form.html"
           class="btn btn-primary btn-sm mt-2">
           Ir a registrar evaluaciones
        </a>
      `;
      btnPromover.disabled = true;
      puedePromover = false;
    } else if (!tieneAprobado) {
      mensajePromocion.textContent =
        "El estudiante no tiene cursos aprobados. No puede ser promovido al siguiente ciclo.";
      btnPromover.disabled = true;
      puedePromover = false;
    } else {
      mensajePromocion.textContent =
        "El estudiante cumple las condiciones para ser promovido al siguiente ciclo.";
      btnPromover.disabled = false;
      puedePromover = true;
    }
  } catch (err) {
    console.error("💥 Error en búsqueda:", err);
    mostrarAlerta("Error de conexión con el SOA-Backend.", "danger");
  }
});

// =========================
// Acción de PROMOVER (usa promover-service POST)
// =========================
btnPromover.addEventListener("click", async () => {
  if (!estudianteActual || !puedePromover) return;

  if (
    !confirm(
      `¿Seguro que deseas promover al estudiante ${estudianteActual.codigo}?`
    )
  ) {
    return;
  }

  try {
    console.log(
      "🚀 Llamando a promover-service para:",
      estudianteActual.codigo
    );

    const res = await fetch(
      `${API_BASE}/promover-service/${estudianteActual.codigo}`,
      { method: "POST" }
    );

    console.log("📡 Res promover:", res.status);

    const dataPromo = await res.json();
    console.log("📦 Data promover:", dataPromo);

    if (!res.ok || dataPromo.status !== "success") {
      mostrarAlerta(
        dataPromo.message || "Error al promover estudiante.",
        "danger"
      );
      return;
    }

    if (dataPromo.detalle) {
      // Redibujamos tabla con el detalle actualizado
      pintarTablaEvaluacionesDesdePromoverService(dataPromo.detalle);
    }

    mensajePromocion.textContent = dataPromo.message || "";
    promocionCard.classList.remove("d-none");

    if (dataPromo.puede_promover) {
      mostrarAlerta(
        "Estudiante promovido correctamente al siguiente ciclo.",
        "success"
      );
      if (dataPromo.ciclo_nuevo) {
        estCiclo.textContent = dataPromo.ciclo_nuevo;
        estudianteActual.ciclo = dataPromo.ciclo_nuevo;
      }
      btnPromover.disabled = true;
      puedePromover = false;
    } else {
      mostrarAlerta(
        dataPromo.message || "El estudiante no puede ser promovido.",
        "warning"
      );
    }
  } catch (err) {
    console.error("💥 Error en promoción:", err);
    mostrarAlerta(
      "Error de conexión al intentar promover al estudiante.",
      "danger"
    );
  }
});
