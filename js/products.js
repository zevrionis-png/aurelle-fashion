
/* =========================================================
   AURELLE FASHION — PRODUCT CATALOGUE
   Central product database for all store pages
========================================================= */

"use strict";

/* ---------------------------------------------------------
   1. PRODUCT DATABASE
--------------------------------------------------------- */

window.AURELLE_PRODUCTS = [

  {
    id: "AUR-001",
    name: "The Solenne Maxi Dress",
    category: "Dresses",
    price: 48500,
    oldPrice: 55000,
    badge: "Bestseller",
    featured: true,
    createdAt: "2026-12-11",
    stock: 18,

    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=900",

    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=900",
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=900",
      "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=900"
    ],

    description:
      "An elegant maxi dress designed for effortless sophistication. Perfect for special occasions, evening outings and refined everyday styling.",

    sizes: ["XS", "S", "M", "L", "XL"],

    colors: [
      { name: "Espresso", hex: "#493329" },
      { name: "Black", hex: "#171717" },
      { name: "Champagne", hex: "#D8C5A5" }
    ]
  },

  {
    id: "AUR-002",
    name: "The Everyday Linen Shirt",
    category: "Tops",
    price: 28500,
    oldPrice: 32000,
    badge: "New Arrival",
    featured: true,
    createdAt: "2026-12-10",
    stock: 25,

    image: "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=900",

    images: [
      "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=900",
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900"
    ],

    description:
      "A versatile linen-inspired shirt with a relaxed silhouette. An easy wardrobe essential for casual and smart-casual looks.",

    sizes: ["XS", "S", "M", "L", "XL"],

    colors: [
      { name: "Ivory", hex: "#F4EBDD" },
      { name: "White", hex: "#FFFFFF" },
      { name: "Sand", hex: "#C9B69A" }
    ]
  },

  {
    id: "AUR-003",
    name: "The Modern Tailored Blazer",
    category: "Outerwear",
    price: 65000,
    oldPrice: 75000,
    badge: "Editor's Pick",
    featured: true,
    createdAt: "2026-12-09",
    stock: 12,

    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900",

    images: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900",
      "https://images.unsplash.com/photo-1548624149-f07f9a5b7c9c?w=900"
    ],

    description:
      "A structured blazer with a clean, modern finish. Designed to elevate office outfits and sophisticated weekend styling.",

    sizes: ["S", "M", "L", "XL"],

    colors: [
      { name: "Black", hex: "#171717" },
      { name: "Camel", hex: "#B58B63" },
      { name: "Cream", hex: "#E8DDC9" }
    ]
  },

  {
    id: "AUR-004",
    name: "The Classic Wide-Leg Trousers",
    category: "Bottoms",
    price: 36500,
    oldPrice: 42000,
    badge: "",
    featured: true,
    createdAt: "2026-12-08",
    stock: 20,

    image: "https://images.unsplash.com/photo-1506629905607-d9d8d6f1f6a7?w=900",

    images: [
      "https://images.unsplash.com/photo-1506629905607-d9d8d6f1f6a7?w=900",
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=900"
    ],

    description:
      "Wide-leg trousers with a timeless silhouette, made for comfortable movement and polished everyday outfits.",

    sizes: ["XS", "S", "M", "L", "XL"],

    colors: [
      { name: "Espresso", hex: "#493329" },
      { name: "Black", hex: "#171717" },
      { name: "Stone", hex: "#B8AA98" }
    ]
  },

  {
    id: "AUR-005",
    name: "The Celeste Evening Gown",
    category: "Dresses",
    price: 82000,
    oldPrice: 95000,
    badge: "Premium",
    featured: true,
    createdAt: "2026-12-07",
    stock: 8,

    image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=900",

    images: [
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=900",
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=900"
    ],

    description:
      "A refined evening gown with an elegant silhouette. Created for memorable celebrations and formal occasions.",

    sizes: ["XS", "S", "M", "L"],

    colors: [
      { name: "Black", hex: "#171717" },
      { name: "Wine", hex: "#722F37" },
      { name: "Champagne", hex: "#D8C5A5" }
    ]
  },

  {
    id: "AUR-006",
    name: "The Minimalist Knit Top",
    category: "Tops",
    price: 22000,
    oldPrice: 26000,
    badge: "",
    featured: true,
    createdAt: "2026-12-06",
    stock: 30,

    image: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=900",

    images: [
      "https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=900",
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900"
    ],

    description:
      "A simple knit top with a versatile shape. An effortless piece for layering and everyday wardrobe combinations.",

    sizes: ["XS", "S", "M", "L", "XL"],

    colors: [
      { name: "Ivory", hex: "#F4EBDD" },
      { name: "Black", hex: "#171717" },
      { name: "Mocha", hex: "#80634D" }
    ]
  },

  {
    id: "AUR-007",
    name: "The Weekend Denim Jacket",
    category: "Outerwear",
    price: 42000,
    oldPrice: 48000,
    badge: "Popular",
    featured: true,
    createdAt: "2026-12-05",
    stock: 14,

    image: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=900",

    images: [
      "https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=900",
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900"
    ],

    description:
      "A casual denim jacket with a timeless finish. Easy to layer over dresses, shirts and relaxed everyday outfits.",

    sizes: ["S", "M", "L", "XL"],

    colors: [
      { name: "Blue Denim", hex: "#476681" },
      { name: "Dark Denim", hex: "#26394B" }
    ]
  },

  {
    id: "AUR-008",
    name: "The Signature Pleated Skirt",
    category: "Bottoms",
    price: 31500,
    oldPrice: 37000,
    badge: "New Arrival",
    featured: true,
    createdAt: "2026-12-04",
    stock: 16,

    image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=900",

    images: [
      "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=900",
      "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=900"
    ],

    description:
      "A beautifully styled pleated skirt that pairs easily with fitted tops, shirts and elegant blouses.",

    sizes: ["XS", "S", "M", "L"],

    colors: [
      { name: "Black", hex: "#171717" },
      { name: "Cream", hex: "#E8DDC9" },
      { name: "Brown", hex: "#795548" }
    ]
  },

  {
    id: "AUR-009",
    name: "The Soft Structure Handbag",
    category: "Accessories",
    price: 39500,
    oldPrice: 45000,
    badge: "",
    featured: true,
    createdAt: "2026-12-03",
    stock: 10,

    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900",

    images: [
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900",
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=900"
    ],

    description:
      "A versatile handbag with a clean silhouette and understated detailing. Designed to complement everyday looks.",

    sizes: ["One Size"],

    colors: [
      { name: "Tan", hex: "#B87945" },
      { name: "Black", hex: "#171717" },
      { name: "Cream", hex: "#E8DDC9" }
    ]
  },

  {
    id: "AUR-010",
    name: "The Everyday Leather Slides",
    category: "Footwear",
    price: 27500,
    oldPrice: 32000,
    badge: "",
    featured: false,
    createdAt: "2026-12-02",
    stock: 22,

    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=900",

    images: [
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=900",
      "https://images.unsplash.com/photo-1562273138-f46be4ebdf33?w=900"
    ],

    description:
      "Simple and versatile slides designed for relaxed days and comfortable everyday styling.",

    sizes: ["37", "38", "39", "40", "41", "42"],

    colors: [
      { name: "Tan", hex: "#B87945" },
      { name: "Black", hex: "#171717" }
    ]
  },

  {
    id: "AUR-011",
    name: "The Everyday Statement Sunglasses",
    category: "Accessories",
    price: 18500,
    oldPrice: 22000,
    badge: "Popular",
    featured: false,
    createdAt: "2026-12-01",
    stock: 28,

    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=900",

    images: [
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=900",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=900"
    ],

    description:
      "A statement accessory with a timeless frame, designed to add a polished finish to everyday outfits.",

    sizes: ["One Size"],

    colors: [
      { name: "Black", hex: "#171717" },
      { name: "Tortoiseshell", hex: "#80552F" }
    ]
  },

  {
    id: "AUR-012",
    name: "The Modern Wrap Dress",
    category: "Dresses",
    price: 44500,
    oldPrice: 51000,
    badge: "New Arrival",
    featured: false,
    createdAt: "2026-11-30",
    stock: 15,

    image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=900",

    images: [
      "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=900",
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=900"
    ],

    description:
      "A versatile wrap-style dress with a flattering adjustable silhouette. Suitable for daytime events and evening occasions.",

    sizes: ["XS", "S", "M", "L", "XL"],

    colors: [
      { name: "Terracotta", hex: "#B5543A" },
      { name: "Black", hex: "#171717" },
      { name: "Olive", hex: "#6B705C" }
    ]
  }

];


/* ---------------------------------------------------------
   2. FIND A PRODUCT BY ID
--------------------------------------------------------- */

window.AURELLE_GET_PRODUCT = function (id) {

  return window.AURELLE_PRODUCTS.find(
    product => product.id === id
  ) || null;

};


/* ---------------------------------------------------------
   3. GET FEATURED PRODUCTS
--------------------------------------------------------- */

window.AURELLE_GET_FEATURED_PRODUCTS = function (limit = 8) {

  return window.AURELLE_PRODUCTS
    .filter(product => product.featured)
    .slice(0, limit);

};


/* ---------------------------------------------------------
   4. GET PRODUCTS BY CATEGORY
--------------------------------------------------------- */

window.AURELLE_GET_PRODUCTS_BY_CATEGORY = function (category) {

  if (!category || category.toLowerCase() === "all") {
    return [...window.AURELLE_PRODUCTS];
  }

  return window.AURELLE_PRODUCTS.filter(
    product =>
      product.category.toLowerCase() === category.toLowerCase()
  );

};


/* ---------------------------------------------------------
   5. GET RELATED PRODUCTS
--------------------------------------------------------- */

window.AURELLE_GET_RELATED_PRODUCTS = function (
  productId,
  limit = 4
) {

  const currentProduct = window.AURELLE_GET_PRODUCT(productId);

  if (!currentProduct) return [];

  return window.AURELLE_PRODUCTS
    .filter(product =>
      product.id !== productId &&
      product.category === currentProduct.category
    )
    .slice(0, limit);

};


/* ---------------------------------------------------------
   6. GET AVAILABLE CATEGORIES
--------------------------------------------------------- */

window.AURELLE_GET_CATEGORIES = function () {

  return [
    ...new Set(
      window.AURELLE_PRODUCTS.map(product => product.category)
    )
  ];

};


/* ---------------------------------------------------------
   7. PRODUCT AVAILABILITY
--------------------------------------------------------- */

window.AURELLE_IS_IN_STOCK = function (productId) {

  const product = window.AURELLE_GET_PRODUCT(productId);

  return Boolean(product && product.stock > 0);

};


/* ---------------------------------------------------------
   8. INITIALIZATION
--------------------------------------------------------- */

console.info(
  `Aurelle Fashion catalogue loaded: ${window.AURELLE_PRODUCTS.length} products.`
);
