# ⚽ Primer Toque Centro Formativo — Sistema de Inscripción

Aplicación web para la gestión e inscripción a los programas de entrenamiento formativo de **Primer Toque Centro Formativo** (Pilar, Buenos Aires). Los programas se gestionan desde **Firebase (Cloud Firestore)** con validación transaccional de vacantes en tiempo real y persistencia local en **localStorage**.

## Funcionalidades
- **Catálogo de programas**: listado dinámico desde Firestore con buscador en tiempo real y filtros por categoría (Infantil, Técnica, Arqueros, Alto Rendimiento, etc.).
- **Detalle del programa**: visualización de objetivos, descripción, valor y vacantes disponibles en tiempo real.
- **Selector de vacantes**: control de cupos (+ / −) respetando el límite máximo disponible por programa.
- **Carrito de inscripción**: cálculo automático de totales, modificación de cantidades y opción de vaciado.
- **Persistencia en localStorage**: conservación del estado de la inscripción ante recargas o navegación entre páginas.
- **Confirmación transaccional con Firestore**: descuento seguro de vacantes mediante `runTransaction` garantizando atomicidad (si no hay cupo suficiente, se cancela la inscripción).
- **Historial de inscripciones**: registro persistente de inscripciones confirmadas con fecha y desglose de programas.
- **Formulario de contacto**: canal directo de comunicación con la administración de la academia en Pilar.

## Seguridad y Manipulación Segura del DOM
- **Prevención de XSS**: toda la renderización dinámica en el catálogo, detalle, carrito e historial se realiza exclusivamente con `document.createElement`, `textContent`, `append` y `replaceChildren`. Ningún dato proveniente de Firestore o localStorage se interpreta como HTML, evitando inyecciones de código.
- **Control de concurrencia**: transacciones en Firestore para evitar sobreinscripción cuando múltiples usuarios reservan simultáneamente la última vacante.

## Tecnologías
- HTML5 semántico
- CSS3 responsive con diseño adaptable a dispositivos móviles (breakpoint 820px)
- JavaScript moderno (ES Modules, manipulación segura del DOM, async/await)
- Firebase Cloud Firestore (SDK web 10)
- Testing automatizado end-to-end con Python y Playwright

## Estructura del Proyecto
```
index.html            Catálogo de programas con buscador y filtros
detalles.html         Ficha del programa y selección de vacantes
carrito.html          Gestión de vacantes y confirmación de inscripción
historial.html        Registro de inscripciones anteriores
contacto.html         Canal de contacto de la sede Pilar
subir-productos.html  Carga inicial de programas formativos
firestore.rules       Reglas de seguridad y control de acceso Firestore
styles.css            Diseño visual y estilos responsivos
js/
  dom.js              Funciones utilitarias para construcción segura de nodos
  comun.js            Formateo de moneda y funciones compartidas
  cargarproductos.js  Lógica del catálogo, filtros y buscador
  detalles.js         Lógica de detalle y selección de cupos
  carrito.js          Gestión del carrito y transacción en Firestore
  historial.js        Renderizado del historial de inscripciones
  contacto.js         Validación y envío del formulario de contacto
tests/
  comprobar_dom.py    Suite de pruebas Playwright (seguridad DOM y flujos)
```

## Pruebas Automatizadas
Para ejecutar la suite de pruebas de regresión:
```bash
python -m http.server 8091
python tests/comprobar_dom.py
```
