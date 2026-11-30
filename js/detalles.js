import { crearElemento, crearImagen, crearEnlace } from "./dom.js";
import { leerCarrito, guardarCarrito, formatoPrecio, aviso } from "./comun.js";

const productojson = JSON.parse(localStorage.getItem("producto"));
const caja = document.getElementById("boxdetalle");
let contar = 0;

const cargar = () => {
  if (!productojson) {
    const mensaje = crearElemento("p", "vacio", "No elegiste ningún programa. ");
    mensaje.append(crearEnlace("index.html", "Volver al inicio"));
    caja.replaceChildren(mensaje);
    return;
  }
  const yaEnCarrito = leerCarrito().find(p => p.id === productojson.id)?.cantidad || 0;
  const imagen = crearElemento("div", "detalle-img");
  imagen.append(crearImagen(productojson.imagen, productojson.nombre));
  const info = crearElemento("div", "detalle-info");
  const precio = crearElemento("h3", "", formatoPrecio(productojson.precio) + " ");
  precio.append(crearElemento("small", "", "/ mes"));
  const controles = crearElemento("div");
  controles.id = "boxcontador";
  const restarBoton = crearElemento("button", "", "−");
  restarBoton.id = "btnrestar";
  restarBoton.type = "button";
  restarBoton.setAttribute("aria-label", "Restar");
  restarBoton.addEventListener("click", restar);
  const contador = crearElemento("p", "", "0");
  contador.id = "contador";
  const sumarBoton = crearElemento("button", "", "+");
  sumarBoton.id = "btnsumar";
  sumarBoton.type = "button";
  sumarBoton.setAttribute("aria-label", "Sumar");
  sumarBoton.addEventListener("click", sumar);
  controles.append(restarBoton, contador, sumarBoton);
  const subtotal = crearElemento("p", "", "Subtotal: " + formatoPrecio(0));
  subtotal.id = "subtotal";
  const agregarBoton = crearElemento("button", "btn btn-verde", "Agregar al carrito");
  agregarBoton.id = "btnagregar";
  agregarBoton.type = "button";
  agregarBoton.addEventListener("click", agregar);
  info.append(
    crearElemento("span", "chip", productojson.categoria ?? "Programa"),
    crearElemento("h2", "", productojson.nombre),
    crearElemento("p", "", productojson.descripcion), precio,
    crearElemento("p", "vacantes", `Vacantes disponibles: ${productojson.stock}${yaEnCarrito ? ` · ya tenés ${yaEnCarrito} en el carrito` : ""}`),
    controles, subtotal, agregarBoton
  );
  caja.replaceChildren(imagen, info);
};

const refrescar = () => {
  document.getElementById("contador").textContent = contar;
  document.getElementById("subtotal").textContent = "Subtotal: " + formatoPrecio(contar * productojson.precio);
};

const restar = () => { if (contar > 0) { contar--; refrescar(); } };

const sumar = () => {
  const yaEnCarrito = leerCarrito().find(p => p.id === productojson.id)?.cantidad || 0;
  if (contar + yaEnCarrito < Number(productojson.stock)) { contar++; refrescar(); }
  else aviso("No hay más vacantes disponibles", "error");
};

const agregar = () => {
  if (contar === 0) return aviso("Elegí la cantidad de inscripciones", "error");
  const carrito = leerCarrito();
  const existente = carrito.find(p => p.id === productojson.id);
  if (existente) {
    existente.cantidad += contar;
    existente.precio = existente.precio_unitario * existente.cantidad;
  } else {
    carrito.push({
      id: productojson.id,
      imagen: productojson.imagen,
      nombre: productojson.nombre,
      cantidad: contar,
      precio_unitario: Number(productojson.precio),
      precio: Number(productojson.precio) * contar
    });
  }
  guardarCarrito(carrito);
  aviso("¡Agregado al carrito!");
  setTimeout(() => (window.location.href = "carrito.html"), 700);
};

cargar();
