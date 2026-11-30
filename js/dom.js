// Crea nodos sin interpretar los datos de los productos como HTML.
export const crearElemento = (etiqueta, clase = "", texto) => {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto !== undefined && texto !== null) elemento.textContent = String(texto);
  return elemento;
};

export const crearImagen = (ruta, nombre, diferida = false) => {
  const imagen = crearElemento("img");
  imagen.alt = String(nombre ?? "");
  if (diferida) imagen.loading = "lazy";
  // Conserva las imágenes locales y HTTP(S); rechaza otros protocolos.
  if (typeof ruta === "string" && ruta.trim()) {
    const url = new URL(ruta, document.baseURI);
    if (url.protocol === "https:" || url.protocol === "http:") imagen.src = url.href;
  }
  return imagen;
};

export const crearEnlace = (ruta, texto) => {
  const enlace = crearElemento("a", "", texto);
  enlace.href = ruta;
  return enlace;
};
