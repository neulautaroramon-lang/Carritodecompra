import { crearElemento, crearImagen, crearEnlace } from "./dom.js";
import { db, firebaseConfigurado } from "./firebase-config.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";
import { formatoPrecio, aviso } from "./comun.js";
import { programas } from "./datos-iniciales.js";

let productos = [];
const contenedor = document.getElementById("boxproductos");

const obtenerProductos = async () => {
  if (!firebaseConfigurado) {
    document.getElementById("avisofirebase").hidden = false;
    return programas.map(p => ({ id: String(p.codigo), ...p }));
  }
  const snapshot = await getDocs(collection(db, "productos"));
  return snapshot.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (a.codigo ?? 0) - (b.codigo ?? 0));
};

const dibujar = (lista) => {
  contenedor.replaceChildren();
  if (lista.length === 0) {
    const mensaje = crearElemento("p", "vacio", "No hay programas cargados. Usá ");
    mensaje.append(crearEnlace("subir-productos.html", "subir-productos.html"), " para cargarlos en Firebase.");
    contenedor.append(mensaje);
    return;
  }
  const fragmento = document.createDocumentFragment();
  for (const producto of lista) {
    const tarjeta = crearElemento("article", "card");
    const imagen = crearElemento("div", "card-img");
    imagen.append(crearImagen(producto.imagen, producto.nombre, true), crearElemento("span", "chip", producto.categoria ?? "Programa"));
    const cuerpo = crearElemento("div", "card-body");
    const pie = crearElemento("div", "card-pie");
    pie.append(crearElemento("strong", "", formatoPrecio(producto.precio)), crearElemento("span", "vacantes", `${producto.stock} vacantes`));
    const boton = crearElemento("button", "btn btn-verde btndetalle", "Ver detalle");
    boton.type = "button";
    boton.addEventListener("click", () => verdetalle(producto.id));
    cuerpo.append(crearElemento("h2", "", producto.nombre), crearElemento("p", "", producto.descripcion), pie, boton);
    tarjeta.append(imagen, cuerpo);
    fragmento.append(tarjeta);
  }
  contenedor.append(fragmento);
};

const verdetalle = (idproducto) => {
  const buscarProducto = productos.find(p => p.id === idproducto);
  localStorage.setItem("producto", JSON.stringify(buscarProducto));
  window.location.href = "detalles.html";
};

// Buscador
document.getElementById("buscador").addEventListener("input", (e) => {
  const q = e.target.value.toLowerCase();
  dibujar(productos.filter(p => p.nombre.toLowerCase().includes(q)));
});

const cargar = async () => {
  contenedor.replaceChildren(crearElemento("p", "vacio", "Cargando programas desde Firebase..."));
  try {
    productos = await obtenerProductos();
    dibujar(productos);
  } catch (error) {
    console.error(error);
    contenedor.replaceChildren(crearElemento("p", "vacio", "No se pudieron cargar los programas. Revisá la configuración de Firebase."));
    aviso("Error al conectar con Firebase", "error");
  }
};
cargar();
