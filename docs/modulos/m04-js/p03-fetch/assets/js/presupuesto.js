/* =====================================================================
   presupuesto.js — Programa de la Práctica 3 (Módulo IV)
   Presupuesto interactivo; los servicios se piden con fetch a
   data/servicios.json (ya no existe servicios.js).
   Se carga con defer: el árbol del DOM está completo.
   Los elementos se crean con createElement y el
   texto se escribe con textContent.
   ===================================================================== */
"use strict";

// Función pura de la Práctica 1 (ya resuelta)
function formatearPrecio(valor) {
  if (valor === null) {
    return "no aplica";
  }
  return `B/. ${valor.toFixed(2)}`;
}

// =====================================================================
// PASO 1 · Referencias y tabla de servicios
// =====================================================================

// 1.1 Referencias a los elementos de la página.
const tablaServicios = document.querySelector("#tabla-servicios");
const sinResultados = document.querySelector("#sin-resultados");
const filtroCategoria = document.querySelector("#filtro-categoria");
const filtroEspecie = document.querySelector("#filtro-especie");
const buscar = document.querySelector("#buscar");
const listaPlan = document.querySelector("#lista-plan");
const planVacio = document.querySelector("#plan-vacio");
const totalPlan = document.querySelector("#total-plan");
const formSolicitud = document.querySelector("#form-solicitud");
const resumen = document.querySelector("#resumen");

let servicios = []; // se llena con lo que devuelva data/servicios.json

// 2.3 Referencias a la región de estado de la carga
const estadoCarga = document.querySelector("#estado-carga");
const mensajeCarga = document.querySelector("#mensaje-carga");
const btnReintentar = document.querySelector("#btn-reintentar");

const plan = []; // códigos de los servicios elegidos, sin repetir. Ej.: ["VAC-01", "CON-01"]

// 1.2 Función auxiliar: crea una celda <td> con su texto.
function crearCelda(texto, clase) {
  const td = document.createElement("td");
  td.textContent = texto;
  if (clase) td.classList.add(clase);
  return td;
}

// 1.3 crearFila(servicio): devuelve UN <tr> para un servicio.
function crearFila(servicio) {
  const fila = document.createElement("tr");
  fila.dataset.codigo = servicio.codigo;

  // Cinco celdas de texto. Si el precio es null, la celda lleva la clase "no-aplica".
  fila.append(
    crearCelda(servicio.codigo),
    crearCelda(servicio.nombre),
    crearCelda(servicio.categoria),
    crearCelda(formatearPrecio(servicio.precioPerro), servicio.precioPerro === null ? "no-aplica" : ""),
    crearCelda(formatearPrecio(servicio.precioGato), servicio.precioGato === null ? "no-aplica" : ""),
  );

  // Sexta celda: el botón
  const boton = document.createElement("button");
  boton.type = "button";
  boton.dataset.codigo = servicio.codigo;
  const celdaBoton = document.createElement("td");
  celdaBoton.append(boton);
  fila.append(celdaBoton);

  // ¿Ya está en el plan?
  if (plan.includes(servicio.codigo)) {
    fila.classList.add("en-plan");
    boton.textContent = "En el plan";
    boton.disabled = true;
  } else {
    boton.textContent = "Agregar";
  }
  return fila;
}

// 1.4 / 2.2 pintarTabla(): aplica los dos filtros (categoría y texto) y coloca las filas.
function pintarTabla() {
  const categoria = filtroCategoria.value; // "todas", "vacunas", …
  const texto = buscar.value.trim().toLowerCase(); // lo escrito, sin espacios, en minúsculas

  const visibles = servicios.filter((s) =>
    (categoria === "todas" || s.categoria === categoria) &&
    s.nombre.toLowerCase().includes(texto));

  tablaServicios.replaceChildren(...visibles.map(crearFila));
  sinResultados.hidden = visibles.length > 0; // el aviso solo se ve si no queda ninguno
}

// =====================================================================
// PASO 2 · Filtros
// =====================================================================

// 2.1 llenarCategorias(): una <option> por cada categoría distinta.
function llenarCategorias() {
  const categorias = [...new Set(servicios.map((s) => s.categoria))];
  const opciones = categorias.map((categoria) => {
    const opcion = document.createElement("option");
    opcion.value = categoria; // lo que se lee con filtroCategoria.value
    opcion.textContent = categoria; // lo que ve el usuario
    return opcion;
  });
  filtroCategoria.append(...opciones);
}

// 2.3 Los tres eventos de los filtros.
filtroCategoria.addEventListener("change", pintarTabla);
buscar.addEventListener("input", pintarTabla);
filtroEspecie.addEventListener("change", pintarPlan);


// =====================================================================
// PASO 3 · Mi plan
// =====================================================================

// 3.1 El precio que cuenta depende de la especie elegida.
function precioSegunEspecie(servicio) {
  return filtroEspecie.value === "perro" ? servicio.precioPerro : servicio.precioGato;
}

// 3.2 pintarPlan(): lista del plan, aviso de plan vacío y total.
function pintarPlan() {
  // 1. De códigos a servicios completos
  const elegidos = plan.map((codigo) => servicios.find((s) => s.codigo === codigo));

  // 2. Un <li> por servicio
  const items = elegidos.map((servicio) => {
    const li = document.createElement("li");
    li.dataset.codigo = servicio.codigo;

    const precio = precioSegunEspecie(servicio);
    const texto = document.createElement("span");
    texto.textContent = precio === null
      ? `${servicio.nombre} · no aplica a esta especie`
      : `${servicio.nombre} · ${formatearPrecio(precio)}`;
    if (precio === null) texto.classList.add("no-suma");

    const quitar = document.createElement("button");
    quitar.type = "button";
    quitar.textContent = "Quitar";

    li.append(texto, quitar);
    return li;
  });
  listaPlan.replaceChildren(...items);

  // 3. Aviso de plan vacío: visible solo si no hay nada
  planVacio.hidden = plan.length > 0;

  // 4. Total (los precios null cuentan como 0)
  const total = elegidos.reduce((suma, s) => suma + (precioSegunEspecie(s) ?? 0), 0);
  totalPlan.textContent = formatearPrecio(total);
}

// 3.3 UN solo manejador "click" en la tabla para todos los «Agregar» (delegación).
tablaServicios.addEventListener("click", (event) => {
  const boton = event.target.closest("button[data-codigo]");
  if (!boton) return; // el clic no fue en un botón
  const codigo = boton.dataset.codigo; // "VAC-01"
  if (!plan.includes(codigo)) { // sin repetir
    plan.push(codigo);
    pintarTabla(); // para que la fila muestre «En el plan»
    pintarPlan(); // para que se vea en «Mi plan»
  }
});

// 3.4 UN solo manejador "click" en la lista del plan para todos los «Quitar».
listaPlan.addEventListener("click", (event) => {
  const boton = event.target.closest("button");
  if (!boton) return;
  const codigo = boton.closest("li").dataset.codigo;
  plan.splice(plan.indexOf(codigo), 1);
  pintarTabla();
  pintarPlan();
});


// =====================================================================
// PASO 4 · Solicitud con validación
// =====================================================================

// 4.1 Referencias a los cuatro campos y arreglo para revisarlos juntos.
const { dueno, correo, mascota, fecha } = formSolicitud.elements;
const campos = [dueno, correo, mascota, fecha];

// 4.2 mensajePara(campo): el texto del error según campo.validity, o "" si es válido.
function mensajePara(campo) {
  const v = campo.validity;
  if (v.valueMissing) return "Este dato es obligatorio.";
  if (v.typeMismatch) return "Escribe un correo válido, por ejemplo nombre@dominio.com.";
  if (v.tooShort) return `Escribe al menos ${campo.minLength} caracteres.`;
  if (v.customError) return campo.validationMessage;
  return ""; // sin errores
}

// 4.3 mostrarError(campo): escribe el mensaje bajo el campo y pone o quita "invalido".
function mostrarError(campo) {
  document.querySelector(`#error-${campo.id}`).textContent = mensajePara(campo);
  campo.classList.toggle("invalido", !campo.validity.valid);
}

// 4.4 revisarFecha(): la clínica no atiende los domingos.
function revisarFecha() {
  fecha.setCustomValidity(""); // 1. limpiar siempre primero
  if (fecha.value) { // 2. solo si eligió una fecha
    const dia = new Date(`${fecha.value}T12:00`).getDay(); // 0 = domingo
    if (dia === 0) {
      fecha.setCustomValidity("La clínica no atiende los domingos. Elige otro día.");
    }
  }
}

// 4.5 Revisar mientras se escribe: "input" llega al formulario desde cualquier campo.
formSolicitud.addEventListener("input", (event) => {
  if (event.target === fecha) revisarFecha(); // la fecha tiene su regla propia
  mostrarError(event.target);
});

// 4.6 Enviar la solicitud.
formSolicitud.addEventListener("submit", (event) => {
  event.preventDefault();

  // 1. Validar los campos
  revisarFecha();
  campos.forEach(mostrarError);
  if (!formSolicitud.checkValidity()) {
    campos.find((c) => !c.validity.valid).focus();
    resumen.textContent = "Revisa los datos marcados.";
    return;
  }

  // 2. El plan no puede estar vacío
  if (plan.length === 0) {
    resumen.textContent = "Agrega al menos un servicio a tu plan antes de enviar la solicitud.";
    return;
  }

  // 3. Armar la solicitud
  const datos = Object.fromEntries(new FormData(formSolicitud));
  const solicitud = {
    ...datos, // dueno, correo, mascota, fecha
    especie: filtroEspecie.value,
    servicios: [...plan],
    total: totalPlan.textContent,
  };
  console.log("Solicitud enviada:", solicitud);

  resumen.textContent =
    `Gracias, ${solicitud.dueno}. Recibimos la solicitud para ${solicitud.mascota} ` +
    `(${plan.length} servicio(s), ${solicitud.total}) para el ${solicitud.fecha}. ` +
    `Te escribiremos a ${solicitud.correo}.`;
  formSolicitud.reset();
});


// =====================================================================
// PASO 3 · cargarServicios() con fetch
// =====================================================================

// Controles que se deshabilitan mientras carga (nadie filtra una tabla que aún no existe)
const controles = [filtroCategoria, filtroEspecie, buscar, formSolicitud.querySelector("button")];

async function cargarServicios() {
  // Estado «cargando»
  estadoCarga.classList.remove("con-error"); // por si venía de un error anterior
  mensajeCarga.textContent = "Cargando servicios…";
  btnReintentar.hidden = true;
  controles.forEach((control) => { control.disabled = true; });

  try {
    const respuesta = await fetch("data/servicios.json");
    if (!respuesta.ok) { // 404, 500…
      throw new Error(`el servidor respondió ${respuesta.status} (${respuesta.statusText})`);
    }
    const datos = await respuesta.json();
    servicios = datos.servicios;
    console.log(`Servicios cargados: ${servicios.length} (actualizado el ${datos.actualizado})`);

    filtroCategoria.replaceChildren(filtroCategoria.options[0]); // deja solo «Todas»
    llenarCategorias();
    pintarTabla();
    pintarPlan();
    mensajeCarga.textContent = ""; // todo bien: sin mensaje
  } catch (error) {
    console.error("No se pudieron cargar los servicios:", error);
    estadoCarga.classList.add("con-error"); // el CSS lo pinta en rojo
    if (error instanceof TypeError) {
      mensajeCarga.textContent = "No se pudo conectar para leer los servicios. " +
        "Revisa que la página se abra con un servidor (http://), no con doble clic.";
    } else if (error instanceof SyntaxError) {
      mensajeCarga.textContent = "El archivo de servicios no tiene un formato JSON válido.";
    } else {
      mensajeCarga.textContent = `No se pudieron leer los servicios: ${error.message}.`;
    }
    btnReintentar.hidden = false; // mostrar Reintentar
  } finally {
    controles.forEach((control) => { control.disabled = false; });
  }
}

// 3.5 El botón Reintentar vuelve a llamar a la función.
btnReintentar.addEventListener("click", cargarServicios);


// =====================================================================
// INICIO
// =====================================================================
pintarPlan();
cargarServicios();
