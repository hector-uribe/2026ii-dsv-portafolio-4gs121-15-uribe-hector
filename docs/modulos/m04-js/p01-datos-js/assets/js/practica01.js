/* =====================================================================
   practica01.js — Programa principal de la Práctica 1 (Módulo IV)
   Datos de ConSentidos en JavaScript.
   Se carga después de salida.js y servicios.js (los tres con defer),
   así que aquí ya existen la función mostrar() y la constante SERVICIOS.
   ===================================================================== */
"use strict";

// =====================================================================
// PASO 1 · Revisar los datos
// =====================================================================
// 1.2 Los servicios en la consola, como tabla.
console.table(SERVICIOS);

// 1.3 Cuántos servicios hay, escrito en la página.
mostrar("Servicios registrados", `La clínica ofrece ${SERVICIOS.length} servicios.`);


// =====================================================================
// PASO 2 · Función pura para el formato de precio
// =====================================================================
//   formatearPrecio(18)   → "B/. 18.00"
//   formatearPrecio(null) → "no aplica"
function formatearPrecio(valor) {
  if (valor === null) {
    return "no aplica";
  }
  return `B/. ${valor.toFixed(2)}`;
}


// =====================================================================
// PASO 3 · filter + map: servicios de una categoría
// =====================================================================
// 3.1 La categoría elegida, en una constante.
const CATEGORIA = "vacunas";

// 3.2 filter: los servicios de esa categoría.
const deLaCategoria = SERVICIOS.filter((servicio) => servicio.categoria === CATEGORIA);

// 3.3 map: cada servicio convertido en una línea de texto.
const lineas = deLaCategoria.map(({ nombre, precioPerro, precioGato, duracionMin }) =>
  `${nombre} · perro ${formatearPrecio(precioPerro)} · gato ${formatearPrecio(precioGato)} · ${duracionMin} min`
);

// 3.4 Muestra las líneas con mostrar().
mostrar(`Servicios de la categoría «${CATEGORIA}»`, lineas);


// =====================================================================
// PASO 4 · reduce: costo de un plan de vacunación
// =====================================================================
// 4.1 El plan: un arreglo de códigos (una vacuna puede repetirse).
const PLAN_CACHORRO = ["VAC-02", "VAC-02", "VAC-04", "VAC-01"];

// 4.2 De códigos a servicios con map + find.
const dosisDelPlan = PLAN_CACHORRO.map((codigo) => SERVICIOS.find((servicio) => servicio.codigo === codigo));

// 4.3 El total con reduce (valor inicial 0).
const totalPlan = dosisDelPlan.reduce((total, servicio) => total + servicio.precioPerro, 0);

// 4.4 Muestra cada dosis y el total.
mostrar("Plan de vacunación de un cachorro", [
  ...dosisDelPlan.map((servicio, i) => `Dosis ${i + 1}: ${servicio.nombre} · ${formatearPrecio(servicio.precioPerro)}`),
  `Total del plan: ${formatearPrecio(totalPlan)}`,
]);


// =====================================================================
// PASO 5 · Clase Cita con estado privado y validación
// =====================================================================
class Cita {
  // 5.1 Campo privado: solo se lee o cambia desde dentro de la clase.
  #estado = "pendiente";

  // 5.2 El constructor valida con throw antes de guardar nada.
  constructor(mascota, codigoServicio, fecha) {
    if (!mascota?.trim()) {
      throw new Error("Falta el nombre de la mascota");
    }
    const servicio = SERVICIOS.find((s) => s.codigo === codigoServicio);
    if (!servicio) {
      throw new Error(`El servicio ${codigoServicio} no existe`);
    }
    if (!fecha) {
      throw new RangeError("La cita necesita una fecha");
    }
    this.mascota = mascota.trim();
    this.servicio = servicio; // se guarda el objeto completo, no solo el código
    this.fecha = fecha;
  }

  // 5.3 getter (solo lectura), confirmar() y resumen().
  get estado() {
    return this.#estado;
  }

  confirmar() {
    this.#estado = "confirmada";
  }

  resumen() {
    return `${this.mascota} · ${this.servicio.nombre} · ${this.fecha} · ${this.#estado}`;
  }
}


// =====================================================================
// PASO 6 · try...catch: una cita válida y dos inválidas
// =====================================================================
// 6.1 Las tres solicitudes de prueba.
const solicitudes = [
  ["Luna", "CON-01", "2026-12-10"], // válida
  ["Rocky", "PEL-99", "2026-12-11"], // servicio inexistente
  ["Kira", "VAC-03", ""], // sin fecha
];

// 6.2 Recorrerlas con for...of; el try va DENTRO del bucle.
for (const [mascota, codigo, fecha] of solicitudes) {
  try {
    const cita = new Cita(mascota, codigo, fecha);
    cita.confirmar();
    mostrar("Cita registrada", cita.resumen());
  } catch (error) {
    console.error(`${error.name}: ${error.message}`);
    mostrar("No se pudo registrar la cita", `${mascota}: ${error.message}`, "error");
  }
}
