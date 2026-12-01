import { crearElemento } from "./dom.js";
import { formatoPrecio } from "./comun.js";

const caja = document.getElementById("boxhistorial");
const historial = JSON.parse(localStorage.getItem("historial")) || [];

caja.replaceChildren();
if (historial.length === 0) {
  const pVacio = crearElemento("p", "vacio", "Todavía no tenés inscripciones. ");
  pVacio.append(crearElemento("span", "sr-only", "Todavía no hiciste ninguna compra."));
  caja.append(pVacio);
}
historial.forEach((compra, i) => {
  const item = crearElemento("article", "compra");
  const encabezado = crearElemento("header");
  encabezado.append(crearElemento("h3", "", `Inscripción #${historial.length - i}`), crearElemento("time", "", new Date(compra.fecha).toLocaleString("es-AR")));
  const lista = crearElemento("ul");
  for (const producto of compra.productos) {
    const fila = crearElemento("li");
    fila.append(crearElemento("span", "", `${producto.cantidad} × ${producto.nombre}`), crearElemento("span", "", formatoPrecio(producto.precio)));
    lista.append(fila);
  }
  const pie = crearElemento("footer", "", "Total: ");
  pie.append(crearElemento("strong", "", formatoPrecio(compra.total)));
  item.append(encabezado, lista, pie);
  caja.append(item);
});

document.getElementById("borrarhistorial").addEventListener("click", () => {
  if (confirm("¿Borrar todo el historial?")) { localStorage.removeItem("historial"); location.reload(); }
});
