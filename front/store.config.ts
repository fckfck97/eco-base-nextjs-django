/**
 * Punto único de personalización de la tienda.
 * Cambia este archivo para reutilizar el frontend con otra marca y catálogo.
 */
export const storeConfig = {
  brand: {
    name: "eco carlos",
    shortName: "eco",
    tagline: "Objetos cotidianos, elegidos para durar.",
    description:
      "Una tienda consciente de hogar, cuidado personal, alimentos y cultivo con menos plástico y más oficio.",
  },
  theme: {
    /** Valores RGB sin comas para que Tailwind conserve transparencias. */
    brand50: "246 249 238",
    brand100: "236 252 203",
    brand300: "198 227 107",
    brand400: "163 230 53",
    brand500: "132 204 22",
    brand600: "101 163 13",
    brand700: "63 98 18",
    brandInk: "26 46 5",
  },
  commerce: {
    currency: "USD",
    currencySymbol: "$",
    freeShippingFrom: 50,
    returnsDays: 30,
    announcement: "Envío gratis desde $50 · Empaques compostables",
  },
  hero: {
    eyebrow: "Una tienda para comprar mejor",
    title: "Menos cosas. Mejores elecciones.",
    description:
      "Productos útiles, honestos y bonitos para una rutina con menos residuos. Seleccionados por su material, origen y durabilidad.",
    primaryAction: "Explorar colección",
    secondaryAction: "Descubrir la tienda",
  },
  contact: {
    email: "hola@ecocarlos.co",
    phone: "+57 300 000 0000",
    location: "Colombia",
  },
  social: {
    instagram: "#",
    facebook: "#",
    x: "#",
  },
} as const;

export type StoreConfig = typeof storeConfig;
