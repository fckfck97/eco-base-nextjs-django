import type { ProductImage } from "./types";

/**
 * Fotografías editoriales incluidas con el frontend. Mantenerlas por nombre
 * permite que funcionen con el catálogo sembrado sin depender de MEDIA_ROOT.
 */
const PRODUCT_IMAGES: Record<string, string> = {
  "Set de Bolsas Reutilizables": "/products/set-bolsas-reutilizables.webp",
  "Envoltorios de Cera de Abeja": "/products/envoltorios-cera-abeja.webp",
  "Esponjas de Luffa Natural": "/products/esponjas-luffa-natural.webp",
  "Detergente Concentrado Vegetal": "/products/detergente-concentrado-vegetal.webp",
  "Pastillas de Jabón Multiusos": "/products/pastillas-jabon-multiusos.webp",
  "Cepillo de Dientes de Bambú": "/products/cepillo-dientes-bambu.webp",
  "Champú Sólido de Karité": "/products/champu-solido-karite.webp",
  "Desodorante en Crema": "/products/desodorante-crema.webp",
  "Crema Facial de Aloe": "/products/crema-facial-aloe.webp",
  "Aceite Corporal de Almendras": "/products/aceite-corporal-almendras.webp",
  "Café de Origen Tostado": "/products/cafe-origen-tostado.webp",
  "Miel Cruda de Montaña": "/products/miel-cruda-montana.webp",
  "Pasta Integral de Espelta": "/products/pasta-integral-espelta.webp",
  "Mix de Frutos Secos": "/products/mix-frutos-secos.webp",
  "Chips de Coco Tostado": "/products/chips-coco-tostado.webp",
  "Camiseta de Algodón Orgánico": "/products/camiseta-algodon-organico.webp",
  "Sudadera de Algodón Reciclado": "/products/sudadera-algodon-reciclado.webp",
  "Mochila de Lona Reciclada": "/products/mochila-lona-reciclada.webp",
  "Gorra de Cáñamo": "/products/gorra-canamo.webp",
  "Kit de Huerto Urbano": "/products/kit-huerto-urbano.webp",
  "Semillas Ecológicas Variadas": "/products/semillas-ecologicas-variadas.webp",
  "Compostera de Interior": "/products/compostera-interior.webp",
  "Activador de Compost Natural": "/products/activador-compost-natural.webp",
};

export function productImage(name: string, fallback?: string): string {
  return PRODUCT_IMAGES[name] ?? fallback ?? "";
}

export function productGallery(
  name: string,
  fallback: ProductImage[] = []
): Array<ProductImage & { alt?: string }> {
  const generated = PRODUCT_IMAGES[name];
  if (!generated) return fallback;

  return [
    {
      id: `generated-${name}`,
      image: generated,
      date_created: "",
      alt: name,
    },
  ];
}
