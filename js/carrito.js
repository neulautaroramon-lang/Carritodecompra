import { crearElemento, crearImagen, crearEnlace } from "./dom.js";
import { db, firebaseConfigurado } from "./firebase-config.js";
import { collection, doc, runTransaction } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";
import { leerCarrito, guardarCarrito, formatoPrecio, aviso } from "./comun.js";

const lista = document.getElementById("lista");
const total = document.getElementById("totalapagar");
const boton = document.getElementById("finalizarcompra");
const vaciar = document.getElementById("vaciarcarrito");

// Calcular totales
export const calcularTotal = (carrito) => carrito.reduce((acc, p) => acc + p.precio, 0);

const cargar = () => {
  const carrito = leerCarrito();
  lista.replaceChildren();
  if (carrito.length === 0) {
    const fila = crearElemento("tr");
    const celda = crearElemento("td", "vacio", "Tu carrito está vacío. ");
    celda.colSpan = 6;
    celda.append(crearEnlace("index.html", "Ver programas"));
    fila.append(celda);
    lista.append(fila);
  }
  for (const producto of carrito) {
    const fila = crearElemento("tr");
    fila.id = producto.id;
    const imagen = crearElemento("td");
    imagen.append(crearImagen(producto.imagen, producto.nombre));
    const subtotal = crearElemento("td");
    subtotal.append(crearElemento("strong", "", formatoPrecio(producto.precio)));
    const acciones = crearElemento("td");
    const eliminar = crearElemento("button", "btn-eliminar", "✕");
    eliminar.type = "button";
    eliminar.title = "Eliminar";
    eliminar.setAttribute("aria-label", "Eliminar " + producto.nombre);
    eliminar.addEventListener("click", () => eliminarProducto(producto.id));
    acciones.append(eliminar);
    fila.append(imagen, crearElemento("td", "", producto.nombre), crearElemento("td", "", producto.cantidad),
      crearElemento("td", "", formatoPrecio(producto.precio_unitario ?? producto.precio / producto.cantidad)), subtotal, acciones);
    lista.append(fila);
  }
  const cantidad = carrito.reduce((a, p) => a + p.cantidad, 0);
  document.getElementById("cantidadtotal").textContent = cantidad;
  total.textContent = formatoPrecio(calcularTotal(carrito));
  boton.disabled = carrito.length === 0;
  vaciar.disabled = carrito.length === 0;
};

const eliminarProducto = (idproductoeliminar) => {
  if (!confirm("¿Seguro que querés eliminar este programa del carrito?")) return;
  guardarCarrito(leerCarrito().filter(p => p.id !== idproductoeliminar));
  aviso("Programa eliminado", "error");
  cargar();
};

vaciar.addEventListener("click", () => {
  if (!confirm("¿Vaciar todo el carrito?")) return;
  guardarCarrito([]);
  cargar();
});

const finalpago = async () => {
  const carrito = leerCarrito();
  if (carrito.length === 0) return;
  const compra = {
    fecha: new Date().toISOString(),
    productos: carrito,
    total: calcularTotal(carrito)
  };
  // Se descuenta el stock y se guarda la compra en Firebase en una sola transacción:
  // si a algún programa no le alcanzan las vacantes, no se compra nada.
  if (firebaseConfigurado) {
    boton.disabled = true;
    try {
      await runTransaction(db, async (tx) => {
        const refs = carrito.map(p => doc(db, "productos", String(p.id)));
        const docs = await Promise.all(refs.map(r => tx.get(r)));
        docs.forEach((d, i) => {
          const disponible = d.exists() && Number.isInteger(d.data().stock) ? d.data().stock : 0;
          if (disponible < carrito[i].cantidad) {
            throw new Error(`No hay vacantes suficientes para "${carrito[i].nombre}" (quedan ${disponible}).`);
          }
        });
        docs.forEach((d, i) => tx.update(refs[i], { stock: Number(d.data().stock) - carrito[i].cantidad }));
        tx.set(doc(collection(db, "compras")), compra);
      });
    } catch (e) {
      console.error("No se pudo completar la compra", e);
      aviso(e.message.startsWith("No hay vacantes") ? e.message : "No se pudo completar la inscripción. Probá de nuevo.", "error");
      boton.disabled = false;
      return;
    }
  }
  // Historial de compras en localStorage
  const historial = JSON.parse(localStorage.getItem("historial")) || [];
  historial.unshift(compra);
  localStorage.setItem("historial", JSON.stringify(historial));
  guardarCarrito([]);
  cargar();
  document.getElementById("modaltotal").textContent = formatoPrecio(compra.total);
  document.getElementById("modalexito").showModal();
};
boton.addEventListener("click", finalpago);
document.getElementById("cerrarmodal").addEventListener("click", () => document.getElementById("modalexito").close());

cargar();
