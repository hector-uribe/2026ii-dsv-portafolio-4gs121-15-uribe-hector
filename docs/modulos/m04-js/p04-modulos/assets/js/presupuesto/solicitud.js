/* solicitud.js — Formulario de solicitud con validación.
   Práctica 4 · Paso 4.2. Casi todo viene de la Práctica 3.
   Importa de tabla.js, pero tabla.js NO importa de aquí (sin dependencia circular). */
import * as plan from "./plan.js";
import { totalTexto, especie } from "./tabla.js";

// 4.2a Referencias del formulario.
const formSolicitud = document.querySelector("#form-solicitud");
const resumen = document.querySelector("#resumen");
const { dueno, correo, mascota, fecha } = formSolicitud.elements;
const campos = [dueno, correo, mascota, fecha];

// 4.2d El botón de enviar, para que main.js lo deshabilite durante la carga.
export const botonEnviar = formSolicitud.querySelector("button");

// 4.2b Estas tres funciones se copian sin cambios.
function mensajePara(campo) {
  const v = campo.validity;
  if (v.valueMissing) return "Este dato es obligatorio.";
  if (v.typeMismatch) return "Escribe un correo válido, por ejemplo nombre@dominio.com.";
  if (v.tooShort) return `Escribe al menos ${campo.minLength} caracteres.`;
  if (v.customError) return campo.validationMessage;
  return "";
}

function mostrarError(campo) {
  document.querySelector(`#error-${campo.id}`).textContent = mensajePara(campo);
  campo.classList.toggle("invalido", !campo.validity.valid);
}

function revisarFecha() {
  fecha.setCustomValidity("");
  if (fecha.value) {
    const dia = new Date(`${fecha.value}T12:00`).getDay(); // 0 = domingo
    if (dia === 0) {
      fecha.setCustomValidity("La clínica no atiende los domingos. Elige otro día.");
    }
  }
}

// 4.2c Los dos listeners del formulario, dentro de esta función.
export function iniciarSolicitud() {
  formSolicitud.addEventListener("input", (event) => {
    if (event.target === fecha) revisarFecha();
    mostrarError(event.target);
  });

  formSolicitud.addEventListener("submit", (event) => {
    event.preventDefault();

    revisarFecha();
    campos.forEach(mostrarError);
    if (!formSolicitud.checkValidity()) {
      campos.find((c) => !c.validity.valid).focus();
      resumen.textContent = "Revisa los datos marcados.";
      return;
    }

    if (plan.listar().length === 0) { // cambio: plan.length → plan.listar().length
      resumen.textContent = "Agrega al menos un servicio a tu plan antes de enviar la solicitud.";
      return;
    }

    const datos = Object.fromEntries(new FormData(formSolicitud));
    const solicitud = {
      ...datos,
      especie: especie(), // cambio: filtroEspecie.value → especie()
      servicios: plan.listar(), // cambio: [...plan] → plan.listar()
      total: totalTexto(), // cambio: totalPlan.textContent → totalTexto()
    };
    console.log("Solicitud enviada:", solicitud);

    // OJO: aquí antes decía plan.length; con `plan` como módulo daría «undefined».
    resumen.textContent =
      `Gracias, ${solicitud.dueno}. Recibimos la solicitud para ${solicitud.mascota} ` +
      `(${solicitud.servicios.length} servicio(s), ${solicitud.total}) para el ${solicitud.fecha}. ` +
      `Te escribiremos a ${solicitud.correo}.`;
    formSolicitud.reset();
  });
}
