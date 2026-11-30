# ⚽ Academia de Fútbol Elite — Carrito de Compras

Aplicación web de carrito de compras para inscribirse a los programas de entrenamiento de una academia de fútbol. Los programas se cargan desde **Firebase (Cloud Firestore)** y el carrito se guarda en **localStorage**.

## Funcionalidades
- Listado de programas cargados desde Firebase (con buscador).
- Ver detalle de cada programa.
- Elegir cantidad (+ / −) respetando las vacantes disponibles.
- Agregar al carrito (si el programa ya está, suma la cantidad).
- Icono del carrito con notificación de cantidad de productos.
- Tabla del carrito: eliminar productos, vaciar carrito y cálculo de totales.
- Persistencia en localStorage (el carrito no se pierde al recargar).
- Finalizar compra con mensaje de éxito; la compra se guarda en el historial y en Firestore (colección `compras`).
- Historial de compras.

## Tecnologías
- HTML5 semántico
- CSS3 (estilo propio, responsive)
- JavaScript (ES Modules, manejo del DOM, eventos, localStorage)
- Firebase Cloud Firestore (SDK web 10)
- Git + GitHub, despliegue en Vercel

## Estructura
```
index.html            Programas (cargados desde Firebase)
detalles.html         Detalle y cantidad
carrito.html          Tabla del carrito, totales y finalizar compra
historial.html        Historial de compras
contacto.html         Formulario de contacto
subir-productos.html  Carga inicial de programas (requiere habilitar escritura temporalmente)
firestore.rules       Reglas de seguridad de Firestore
js/                   Lógica JavaScript
img/                  Imágenes
```

## Stock y seguridad
- Al finalizar la compra se descuentan las vacantes en Firestore con una transacción: si no alcanzan, la compra no se realiza.
- Las reglas sólo permiten leer los programas y bajar su stock (nunca subirlo, crearlos ni borrarlos). Las compras sólo se pueden crear.

## Autores
Grupo — Academia de Fútbol Elite · 2026

## Corrección de la creación de contenido
Esta versión reemplaza la creación de contenido mediante cadenas HTML en el catálogo, el detalle, el carrito y el historial.
- `document.createElement` crea cada elemento.
- `textContent` coloca nombres, descripciones e importes como texto, sin interpretarlos como etiquetas HTML.
- `append` agrega los nodos y `replaceChildren` limpia o reemplaza su contenido.
- `addEventListener` conserva los eventos de los botones.
- `js/dom.js` reúne las funciones de creación compartidas.

Para explicar en la presentación: «Creamos los elementos con createElement y colocamos los datos con textContent. Así, los textos de Firebase no se interpretan como HTML».

Se verificó la lectura real desde Firebase y el recorrido hasta el carrito con recarga. La confirmación de compra y el descuento de vacantes se probaron con Firebase simulado para no modificar registros reales. No se agregó una pasarela de pago ni se cambiaron las reglas de Firebase.

### Ejecutar la prueba de regresión
Instalar Python y Playwright (`pip install playwright` y `playwright install chromium`). Desde la carpeta del proyecto, servir los archivos con `python -m http.server 8091` y, en otra terminal, ejecutar `python tests/comprobar_dom.py`. Las operaciones de Firebase de esta prueba son simuladas.
