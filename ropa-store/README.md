# AMAXIS Store (Frontend)

Tienda web premium para la marca **AMAXIS**, construida con **HTML, CSS y JavaScript vanilla**.

## Qué incluye
- Portada con video real de AMAXIS (`assets/videos/amaxis-portada.mp4`).
- Secciones de **Drops** a pantalla completa (Anima, Ascend, Monarch), cada una con su color y carrusel horizontal de prendas.
- Catálogo completo con búsqueda por nombre/categoría/drop/descripción y filtros combinables (drop, categoría, talla, color, precio, disponibilidad) + orden.
- Ficha de compra emergente con imagen frontal, galería navegable, selección de color y talla, cantidad, favoritos y agregar al carrito.
- Carrito lateral con persistencia en `localStorage`, edición de cantidades y checkout frontend.
- Integración de pago preparada para Stripe (sin transacciones simuladas).
- Enlaces de Instagram apuntando a: https://www.instagram.com/alexisyj?evlk=aWwwYmo1aXQ3MGdq&utm_source=qr

## Estructura
- `index.html` – estructura de la página.
- `css/styles.css` – estilos.
- `js/products.js` – **fuente única** del catálogo (productos, drops, categorías, config).
- `js/cart.js` – lógica del carrito.
- `js/favorites.js` – favoritos.
- `js/filters.js` – búsqueda/filtros/orden.
- `js/main.js` – render UI, modal de producto, interacciones.
- `assets/images/catalogo/` – imágenes reales del catálogo AMAXIS.
- `assets/videos/amaxis-portada.mp4` – video de portada.
- `assets/images/amaxis-portada-poster.webp` – poster del video.

## Cómo ejecutar
Abre `index.html` en el navegador (doble clic). Para una experiencia más estable, usa un servidor local:

```bash
# Python
python -m http.server 5500
# luego abre http://localhost:5500/ropa-store/
```

## Editar catálogo
Edita `js/products.js`:
- Cada producto tiene `id`, `name`, `category`, `drop`, `price`, `sizes`, `colors`, `stock`, `image`, `gallery`, `galleryByColor`, etc.
- Los filtros, búsqueda, tarjetas, modal y carrito leen de esta misma fuente.

## Notas
- No hay backend ni pagos reales. El checkout muestra un resumen y el punto de integración para Stripe.
- Las imágenes y video se cargan desde rutas locales dentro de `ropa-store/assets/`.
