/* plan.js — Estado del plan: patrón módulo y Singleton.
   Práctica 4 · Paso 2.
   El arreglo `codigos` es privado (no se exporta): la única forma de tocarlo
   es la interfaz pública. Un módulo se evalúa una sola vez, así que todos los
   que lo importen ven el MISMO plan (Singleton). */

const codigos = [];   // privado: los códigos elegidos, sin repetir
const oyentes = [];   // funciones a las que se avisa cuando el plan cambia

// 2.1 avisar(): llama a cada función guardada en oyentes. NO se exporta.
function avisar() {
  oyentes.forEach((funcion) => funcion());
}

// 2.2 La interfaz pública: cinco funciones exportadas.
export function agregar(codigo) {
  if (codigos.includes(codigo)) return false; // sin repetir
  codigos.push(codigo);
  avisar();
  return true;
}

export function quitar(codigo) {
  const i = codigos.indexOf(codigo);
  if (i === -1) return; // no estaba
  codigos.splice(i, 1);
  avisar();
}

export function contiene(codigo) {
  return codigos.includes(codigo);
}

export function listar() {
  return [...codigos]; // una copia: quien la reciba no altera el plan verdadero
}

export function alCambiar(funcion) {
  oyentes.push(funcion);
}
