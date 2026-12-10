/* ============================================
   AMAXIS — CATÁLOGO DE PRODUCTOS (FUENTE ÚNICA)
   Generado/integrado desde carpetas CatalogoAmaxis.
   Cada producto incluye: drop, categoría, tallas, colores,
   stock, galería e imágenes por color (cuando aplica).
============================================ */

const PRODUCTS = [
  {
    id: "anima-camiseta",
    name: "Camiseta Anima",
    category: "camisetas",
    gender: "unisex",
    drop: "Drop Anima",
    price: 45,
    oldPrice: null,
    badge: "NEW",
    sizes: [
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Blanco",
        hex: "#f2f2f2"
      },
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 20,
    image: "assets/images/catalogo/anima-camiseta-blanca/frente.webp",
    hoverImage: "assets/images/catalogo/anima-camiseta-blanca/espalda.webp",
    gallery: [
      "assets/images/catalogo/anima-camiseta-blanca/frente.webp",
      "assets/images/catalogo/anima-camiseta-blanca/espalda.webp",
      "assets/images/catalogo/anima-camiseta-blanca/detalle-estampado.webp",
      "assets/images/catalogo/anima-camiseta-blanca/detalle-corona.webp",
      "assets/images/catalogo/anima-camiseta-blanca/detalle-manga-hueso.webp",
      "assets/images/catalogo/anima-camiseta-blanca/detalle-etiqueta.webp"
    ],
    galleryByColor: {
      Blanco: [
        "assets/images/catalogo/anima-camiseta-blanca/frente.webp",
        "assets/images/catalogo/anima-camiseta-blanca/espalda.webp",
        "assets/images/catalogo/anima-camiseta-blanca/detalle-estampado.webp",
        "assets/images/catalogo/anima-camiseta-blanca/detalle-corona.webp",
        "assets/images/catalogo/anima-camiseta-blanca/detalle-manga-hueso.webp",
        "assets/images/catalogo/anima-camiseta-blanca/detalle-etiqueta.webp"
      ],
      Negro: [
        "assets/images/catalogo/anima-camiseta-negra/frente.webp",
        "assets/images/catalogo/anima-camiseta-negra/espalda.webp",
        "assets/images/catalogo/anima-camiseta-negra/detalle-estampado.webp",
        "assets/images/catalogo/anima-camiseta-negra/detalle-corona.webp",
        "assets/images/catalogo/anima-camiseta-negra/detalle-manga-hueso.webp",
        "assets/images/catalogo/anima-camiseta-negra/detalle-etiqueta.webp"
      ]
    },
    description: "Camiseta Anima de AMAXIS. Corte premium con estampado de carácter y detalles gráficos. Disponible en blanco y negro.",
    featured: true,
    bestSeller: true,
    createdAt: "2026-03-12"
  },
  {
    id: "anima-shorts",
    name: "Shorts Anima",
    category: "shorts",
    gender: "unisex",
    drop: "Drop Anima",
    price: 55,
    oldPrice: null,
    badge: "NEW",
    sizes: [
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Blanco",
        hex: "#f2f2f2"
      },
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 16,
    image: "assets/images/catalogo/anima-shorts/blanco-frente.webp",
    hoverImage: "assets/images/catalogo/anima-shorts/blanco-espalda.webp",
    gallery: [
      "assets/images/catalogo/anima-shorts/blanco-frente.webp",
      "assets/images/catalogo/anima-shorts/blanco-espalda.webp",
      "assets/images/catalogo/anima-shorts/blanco-plano-frente.webp",
      "assets/images/catalogo/anima-shorts/blanco-plano-espalda.webp",
      "assets/images/catalogo/anima-shorts/blanco-detalle-anima.webp",
      "assets/images/catalogo/anima-shorts/blanco-detalle-huesos.webp"
    ],
    galleryByColor: {
      Blanco: [
        "assets/images/catalogo/anima-shorts/blanco-frente.webp",
        "assets/images/catalogo/anima-shorts/blanco-espalda.webp",
        "assets/images/catalogo/anima-shorts/blanco-plano-frente.webp",
        "assets/images/catalogo/anima-shorts/blanco-plano-espalda.webp",
        "assets/images/catalogo/anima-shorts/blanco-detalle-anima.webp",
        "assets/images/catalogo/anima-shorts/blanco-detalle-huesos.webp",
        "assets/images/catalogo/anima-shorts/blanco-detalle-cintura.webp",
        "assets/images/catalogo/anima-shorts/blanco-detalle-cordones.webp",
        "assets/images/catalogo/anima-shorts/blanco-detalle-bolsillo.webp",
        "assets/images/catalogo/anima-shorts/blanco-detalle-lateral.webp",
        "assets/images/catalogo/anima-shorts/blanco-detalle-pretina.webp",
        "assets/images/catalogo/anima-shorts/blanco-etiqueta.webp"
      ],
      Negro: [
        "assets/images/catalogo/anima-shorts/negro-frente.webp",
        "assets/images/catalogo/anima-shorts/negro-espalda.webp",
        "assets/images/catalogo/anima-shorts/negro-plano-frente.webp",
        "assets/images/catalogo/anima-shorts/negro-plano-espalda.webp",
        "assets/images/catalogo/anima-shorts/negro-detalle-anima.webp",
        "assets/images/catalogo/anima-shorts/negro-detalle-huesos.webp",
        "assets/images/catalogo/anima-shorts/negro-detalle-cintura.webp",
        "assets/images/catalogo/anima-shorts/negro-detalle-cordones.webp",
        "assets/images/catalogo/anima-shorts/negro-detalle-bolsillo.webp",
        "assets/images/catalogo/anima-shorts/negro-detalle-lateral.webp",
        "assets/images/catalogo/anima-shorts/negro-detalle-pretina.webp",
        "assets/images/catalogo/anima-shorts/negro-etiqueta.webp"
      ]
    },
    description: "Shorts Anima con detalles gráficos y construcción cómoda. Diseño urbano premium disponible en blanco y negro.",
    featured: true,
    bestSeller: false,
    createdAt: "2026-03-12"
  },
  {
    id: "drop02-ascend-hoodie",
    name: "Ascend Hoodie",
    category: "sudaderas",
    gender: "unisex",
    drop: "Drop 02 · Ascend",
    price: 95,
    oldPrice: null,
    badge: "NEW",
    sizes: [
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 10,
    image: "assets/images/catalogo/drop02-ascend-hoodie/modelo-frente.webp",
    hoverImage: "assets/images/catalogo/drop02-ascend-hoodie/modelo-espalda.webp",
    gallery: [
      "assets/images/catalogo/drop02-ascend-hoodie/modelo-frente.webp",
      "assets/images/catalogo/drop02-ascend-hoodie/modelo-espalda.webp",
      "assets/images/catalogo/drop02-ascend-hoodie/modelo-look.webp",
      "assets/images/catalogo/drop02-ascend-hoodie/sudadera-frente.webp",
      "assets/images/catalogo/drop02-ascend-hoodie/sudadera-espalda.webp",
      "assets/images/catalogo/drop02-ascend-hoodie/detalle-capucha.webp",
      "assets/images/catalogo/drop02-ascend-hoodie/detalle-espalda.webp",
      "assets/images/catalogo/drop02-ascend-hoodie/detalle-manga-1.webp",
      "assets/images/catalogo/drop02-ascend-hoodie/detalle-manga-2.webp"
    ],
    description: "Ascend Hoodie (Drop 02). Sudadera premium con presencia, detalles cuidados y estética de elevación.",
    featured: true,
    bestSeller: true,
    createdAt: "2026-02-20"
  },
  {
    id: "drop02-signature-tee",
    name: "Signature Tee",
    category: "camisetas",
    gender: "unisex",
    drop: "Drop 02 · Ascend",
    price: 40,
    oldPrice: null,
    badge: null,
    sizes: [
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 15,
    image: "assets/images/catalogo/drop02-catalogo/01-signature-tee.webp",
    hoverImage: "assets/images/catalogo/drop02-catalogo/detalle-etiqueta-tejida.webp",
    gallery: [
      "assets/images/catalogo/drop02-catalogo/01-signature-tee.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-etiqueta-tejida.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-etiqueta-interior.webp"
    ],
    description: "Esencial AMAXIS con identidad limpia y acabado premium.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-02-18"
  },
  {
    id: "drop02-blueprint-tee",
    name: "Blueprint Tee",
    category: "camisetas",
    gender: "unisex",
    drop: "Drop 02 · Ascend",
    price: 42,
    oldPrice: null,
    badge: null,
    sizes: [
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 12,
    image: "assets/images/catalogo/drop02-catalogo/02-blueprint-tee.webp",
    hoverImage: "assets/images/catalogo/drop02-catalogo/detalle-etiqueta-lateral.webp",
    gallery: [
      "assets/images/catalogo/drop02-catalogo/02-blueprint-tee.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-etiqueta-lateral.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-etiqueta-interior.webp"
    ],
    description: "Gráfica conceptual AMAXIS. Pieza statement del Drop 02.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-02-18"
  },
  {
    id: "drop02-apex-hoodie",
    name: "Apex Hoodie",
    category: "sudaderas",
    gender: "unisex",
    drop: "Drop 02 · Ascend",
    price: 95,
    oldPrice: null,
    badge: null,
    sizes: [
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 8,
    image: "assets/images/catalogo/drop02-catalogo/04-apex-hoodie.webp",
    hoverImage: "assets/images/catalogo/drop02-catalogo/detalle-bordado-logo.webp",
    gallery: [
      "assets/images/catalogo/drop02-catalogo/04-apex-hoodie.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-bordado-logo.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-etiqueta-interior.webp"
    ],
    description: "Silueta cómoda y bordado AMAXIS. Actitud premium diaria.",
    featured: false,
    bestSeller: true,
    createdAt: "2026-02-18"
  },
  {
    id: "drop02-flared-jeans",
    name: "Flared Jeans",
    category: "pantalones",
    gender: "unisex",
    drop: "Drop 02 · Ascend",
    price: 85,
    oldPrice: null,
    badge: null,
    sizes: [
      "XS",
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 9,
    image: "assets/images/catalogo/drop02-catalogo/05-flared-jeans.webp",
    hoverImage: "assets/images/catalogo/drop02-catalogo/detalle-boton.webp",
    gallery: [
      "assets/images/catalogo/drop02-catalogo/05-flared-jeans.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-boton.webp"
    ],
    description: "Corte amplio y caída marcada. Denim AMAXIS elevado.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-02-18"
  },
  {
    id: "drop02-cargo-pants",
    name: "Cargo Pants",
    category: "pantalones",
    gender: "unisex",
    drop: "Drop 02 · Ascend",
    price: 80,
    oldPrice: null,
    badge: null,
    sizes: [
      "XS",
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 10,
    image: "assets/images/catalogo/drop02-catalogo/06-cargo-pants.webp",
    hoverImage: "assets/images/catalogo/drop02-catalogo/detalle-cierre.webp",
    gallery: [
      "assets/images/catalogo/drop02-catalogo/06-cargo-pants.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-cierre.webp"
    ],
    description: "Cargo funcional con estética utilitaria premium.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-02-18"
  },
  {
    id: "drop02-ascend-jacket",
    name: "Ascend Jacket",
    category: "chaquetas",
    gender: "unisex",
    drop: "Drop 02 · Ascend",
    price: 120,
    oldPrice: null,
    badge: null,
    sizes: [
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 6,
    image: "assets/images/catalogo/drop02-catalogo/07-ascend-jacket.webp",
    hoverImage: "assets/images/catalogo/drop02-catalogo/detalle-cierre.webp",
    gallery: [
      "assets/images/catalogo/drop02-catalogo/07-ascend-jacket.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-cierre.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-etiqueta-lateral.webp"
    ],
    description: "Capa exterior de diseño limpio y detalle técnico.",
    featured: true,
    bestSeller: false,
    createdAt: "2026-02-18"
  },
  {
    id: "drop02-cap",
    name: "Cap",
    category: "gorras",
    gender: "unisex",
    drop: "Drop 02 · Ascend",
    price: 35,
    oldPrice: null,
    badge: null,
    sizes: [
      "ÚNICA"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 20,
    image: "assets/images/catalogo/drop02-catalogo/08-cap.webp",
    hoverImage: "assets/images/catalogo/drop02-catalogo/detalle-bordado-logo.webp",
    gallery: [
      "assets/images/catalogo/drop02-catalogo/08-cap.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-bordado-logo.webp"
    ],
    description: "Gorra AMAXIS con branding sutil para cerrar el look.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-02-18"
  },
  {
    id: "drop02-crossbody-bag",
    name: "Crossbody Bag",
    category: "bolsos",
    gender: "unisex",
    drop: "Drop 02 · Ascend",
    price: 60,
    oldPrice: null,
    badge: null,
    sizes: [
      "ÚNICA"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 12,
    image: "assets/images/catalogo/drop02-catalogo/09-crossbody-bag.webp",
    hoverImage: "assets/images/catalogo/drop02-catalogo/detalle-etiqueta-tejida.webp",
    gallery: [
      "assets/images/catalogo/drop02-catalogo/09-crossbody-bag.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-etiqueta-tejida.webp"
    ],
    description: "Bolso crossbody funcional con estética AMAXIS.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-02-18"
  },
  {
    id: "drop02-belt",
    name: "Belt",
    category: "accesorios",
    gender: "unisex",
    drop: "Drop 02 · Ascend",
    price: 45,
    oldPrice: null,
    badge: null,
    sizes: [
      "S",
      "M",
      "L"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 18,
    image: "assets/images/catalogo/drop02-catalogo/10-belt.webp",
    hoverImage: "assets/images/catalogo/drop02-catalogo/detalle-bordado-logo.webp",
    gallery: [
      "assets/images/catalogo/drop02-catalogo/10-belt.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-bordado-logo.webp"
    ],
    description: "Cinturón premium con detalle de marca.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-02-18"
  },
  {
    id: "drop02-socks",
    name: "Socks",
    category: "accesorios",
    gender: "unisex",
    drop: "Drop 02 · Ascend",
    price: 18,
    oldPrice: null,
    badge: null,
    sizes: [
      "ÚNICA"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 30,
    image: "assets/images/catalogo/drop02-catalogo/11-socks.webp",
    hoverImage: "assets/images/catalogo/drop02-catalogo/detalle-etiqueta-tejida.webp",
    gallery: [
      "assets/images/catalogo/drop02-catalogo/11-socks.webp",
      "assets/images/catalogo/drop02-catalogo/detalle-etiqueta-tejida.webp"
    ],
    description: "Calcetines AMAXIS. Comodidad diaria con identidad.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-02-18"
  },
  {
    id: "drop03-crown-hoodie",
    name: "Crown Hoodie",
    category: "sudaderas",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 98,
    oldPrice: null,
    badge: "NEW",
    sizes: [
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 10,
    image: "assets/images/catalogo/drop03-monarch/01-crown-hoodie.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/campana-1.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/01-crown-hoodie.webp",
      "assets/images/catalogo/drop03-monarch/campana-1.webp",
      "assets/images/catalogo/drop03-monarch/campana-2.webp"
    ],
    description: "Hoodie statement del Drop 03. Presencia y confort premium.",
    featured: true,
    bestSeller: true,
    createdAt: "2026-03-05"
  },
  {
    id: "drop03-monarch-bomber",
    name: "Monarch Bomber",
    category: "chaquetas",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 130,
    oldPrice: null,
    badge: "NEW",
    sizes: [
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 7,
    image: "assets/images/catalogo/drop03-monarch/02-monarch-bomber.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/campana-1.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/02-monarch-bomber.webp",
      "assets/images/catalogo/drop03-monarch/campana-1.webp",
      "assets/images/catalogo/drop03-monarch/campana-2.webp"
    ],
    description: "Bomber Monarch con carácter y acabado premium.",
    featured: true,
    bestSeller: false,
    createdAt: "2026-03-05"
  },
  {
    id: "drop03-vertex-denim-jacket",
    name: "Vertex Denim Jacket",
    category: "chaquetas",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 125,
    oldPrice: null,
    badge: null,
    sizes: [
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 6,
    image: "assets/images/catalogo/drop03-monarch/03-vertex-denim-jacket.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/campana-1.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/03-vertex-denim-jacket.webp",
      "assets/images/catalogo/drop03-monarch/campana-1.webp",
      "assets/images/catalogo/drop03-monarch/campana-2.webp"
    ],
    description: "Denim jacket de corte fuerte con identidad AMAXIS.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-03-05"
  },
  {
    id: "drop03-ascent-tee",
    name: "Ascent Tee",
    category: "camisetas",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 42,
    oldPrice: null,
    badge: null,
    sizes: [
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 14,
    image: "assets/images/catalogo/drop03-monarch/04-ascent-tee.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/campana-1.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/04-ascent-tee.webp",
      "assets/images/catalogo/drop03-monarch/campana-1.webp",
      "assets/images/catalogo/drop03-monarch/campana-2.webp"
    ],
    description: "Camiseta Ascent. Minimalismo con mensaje y presencia.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-03-05"
  },
  {
    id: "drop03-longsleeve-elevate",
    name: "Longsleeve Elevate",
    category: "camisetas",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 48,
    oldPrice: null,
    badge: null,
    sizes: [
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 12,
    image: "assets/images/catalogo/drop03-monarch/05-longsleeve-elevate.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/campana-1.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/05-longsleeve-elevate.webp",
      "assets/images/catalogo/drop03-monarch/campana-1.webp",
      "assets/images/catalogo/drop03-monarch/campana-2.webp"
    ],
    description: "Long sleeve Elevate para looks limpios y potentes.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-03-05"
  },
  {
    id: "drop03-rise-flared-denim",
    name: "Rise Flared Denim",
    category: "pantalones",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 88,
    oldPrice: null,
    badge: null,
    sizes: [
      "XS",
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 8,
    image: "assets/images/catalogo/drop03-monarch/06-rise-flared-denim.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/06-rise-flared-denim.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/06-rise-flared-denim.webp"
    ],
    description: "Denim flare con silueta moderna y actitud.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-03-05"
  },
  {
    id: "drop03-dominion-cargo",
    name: "Dominion Cargo",
    category: "pantalones",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 82,
    oldPrice: null,
    badge: null,
    sizes: [
      "XS",
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 9,
    image: "assets/images/catalogo/drop03-monarch/07-dominion-cargo.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/07-dominion-cargo.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/07-dominion-cargo.webp"
    ],
    description: "Cargo Dominion: funcionalidad y estética urbana premium.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-03-05"
  },
  {
    id: "drop03-tactical-vest",
    name: "Tactical Vest",
    category: "chaquetas",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 90,
    oldPrice: null,
    badge: null,
    sizes: [
      "S",
      "M",
      "L",
      "XL"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 7,
    image: "assets/images/catalogo/drop03-monarch/08-tactical-vest.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/campana-1.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/08-tactical-vest.webp",
      "assets/images/catalogo/drop03-monarch/campana-1.webp",
      "assets/images/catalogo/drop03-monarch/campana-2.webp"
    ],
    description: "Chaleco táctico con capas y utilería visual AMAXIS.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-03-05"
  },
  {
    id: "drop03-cap",
    name: "Cap Monarch",
    category: "gorras",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 35,
    oldPrice: null,
    badge: null,
    sizes: [
      "ÚNICA"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 18,
    image: "assets/images/catalogo/drop03-monarch/09-cap.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/09-cap.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/09-cap.webp"
    ],
    description: "Gorra del Drop 03 con branding AMAXIS.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-03-05"
  },
  {
    id: "drop03-beanie",
    name: "Beanie",
    category: "gorras",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 30,
    oldPrice: null,
    badge: null,
    sizes: [
      "ÚNICA"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 16,
    image: "assets/images/catalogo/drop03-monarch/10-beanie.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/10-beanie.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/10-beanie.webp"
    ],
    description: "Beanie esencial para completar el look Monarch.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-03-05"
  },
  {
    id: "drop03-crossbody-bag",
    name: "Crossbody Bag Monarch",
    category: "bolsos",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 62,
    oldPrice: null,
    badge: null,
    sizes: [
      "ÚNICA"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 10,
    image: "assets/images/catalogo/drop03-monarch/11-crossbody-bag.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/11-crossbody-bag.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/11-crossbody-bag.webp"
    ],
    description: "Crossbody bag del Drop 03. Funcional y premium.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-03-05"
  },
  {
    id: "drop03-belt",
    name: "Belt Monarch",
    category: "accesorios",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 45,
    oldPrice: null,
    badge: null,
    sizes: [
      "S",
      "M",
      "L"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 15,
    image: "assets/images/catalogo/drop03-monarch/12-belt.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/12-belt.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/12-belt.webp"
    ],
    description: "Cinturón Monarch con acabado limpio.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-03-05"
  },
  {
    id: "drop03-sneakers",
    name: "Sneakers",
    category: "zapatillas",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 135,
    oldPrice: null,
    badge: "NEW",
    sizes: [
      "38",
      "39",
      "40",
      "41",
      "42",
      "43",
      "44",
      "45"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 8,
    image: "assets/images/catalogo/drop03-monarch/13-sneakers.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/13-sneakers.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/13-sneakers.webp"
    ],
    description: "Sneakers AMAXIS para cerrar el fit con fuerza.",
    featured: true,
    bestSeller: true,
    createdAt: "2026-03-05"
  },
  {
    id: "drop03-socks",
    name: "Socks Monarch",
    category: "accesorios",
    gender: "unisex",
    drop: "Drop 03 · Monarch",
    price: 18,
    oldPrice: null,
    badge: null,
    sizes: [
      "ÚNICA"
    ],
    colors: [
      {
        name: "Negro",
        hex: "#111111"
      }
    ],
    stock: 25,
    image: "assets/images/catalogo/drop03-monarch/14-socks.webp",
    hoverImage: "assets/images/catalogo/drop03-monarch/14-socks.webp",
    gallery: [
      "assets/images/catalogo/drop03-monarch/14-socks.webp"
    ],
    description: "Calcetines Monarch. Detalle final del look.",
    featured: false,
    bestSeller: false,
    createdAt: "2026-03-05"
  }
];

/* ============================================
   CONFIGURACIÓN DE TIENDA
============================================ */
const STORE_CONFIG = {
  currency: "EUR",
  locale: "es-ES",
  freeShippingFrom: 120,
  shippingCost: 4.95,
  brandName: "AMAXIS",
  instagramUrl: "https://www.instagram.com/alexisyj?evlk=aWwwYmo1aXQ3MGdq&utm_source=qr",
  emptyCartMessage: "Tu cesta está vacía.",
  addedToCartMessage: "Añadido a la cesta",
  addedToFavMessage: "Guardado en favoritos",
  removedFromFavMessage: "Eliminado de favoritos"
};

/* Categorías del catálogo (fácil de ampliar) */
const CATALOG_CATEGORIES = [
  { id: "todos", label: "TODOS" },
  { id: "camisetas", label: "CAMISETAS" },
  { id: "sudaderas", label: "SUDADERAS" },
  { id: "chaquetas", label: "CHAQUETAS" },
  { id: "pantalones", label: "PANTALONES" },
  { id: "shorts", label: "SHORTS" },
  { id: "zapatillas", label: "ZAPATILLAS" },
  { id: "gorras", label: "GORRAS" },
  { id: "bolsos", label: "BOLSOS" },
  { id: "accesorios", label: "ACCESORIOS" }
];

window.PRODUCTS = PRODUCTS;
window.STORE_CONFIG = STORE_CONFIG;
window.CATALOG_CATEGORIES = CATALOG_CATEGORIES;
