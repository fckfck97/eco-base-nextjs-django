import io
import random

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.db import transaction
from PIL import Image, ImageDraw

from apps.category.models import Category
from apps.product.models import Product, ProductImage

# Estructura del catálogo de prueba: categoría padre -> subcategorías -> productos.
# Cada producto: (nombre, descripción, precio, precio_comparativo, cantidad, vendidos, color)
CATALOG = {
    'Hogar Sostenible': {
        '#3f7d58': {
            'Cocina Ecológica': [
                ('Set de Bolsas Reutilizables', 'Pack de 5 bolsas de algodón orgánico para frutas y verduras a granel.', 12.90, 19.90, 40, 12),
                ('Envoltorios de Cera de Abeja', 'Alternativa reutilizable al film plástico. Pack de 3 tamaños.', 15.50, 22.00, 25, 8),
                ('Esponjas de Luffa Natural', 'Esponjas 100% vegetales y compostables. Pack de 4 unidades.', 8.75, 11.00, 60, 30),
            ],
            'Limpieza Natural': [
                ('Detergente Concentrado Vegetal', 'Detergente biodegradable sin fosfatos. Rinde 60 lavados.', 18.40, 24.00, 35, 15),
                ('Pastillas de Jabón Multiusos', 'Se disuelven en agua para limpiar cualquier superficie. Cero plástico.', 9.99, 14.50, 80, 22),
            ],
        },
    },
    'Cuidado Personal': {
        '#b5651d': {
            'Higiene Zero Waste': [
                ('Cepillo de Dientes de Bambú', 'Mango de bambú compostable con cerdas suaves libres de BPA.', 4.50, 6.90, 120, 65),
                ('Champú Sólido de Karité', 'Barra de champú artesanal sin sulfatos. Equivale a 2 botellas.', 11.20, 15.00, 45, 18),
                ('Desodorante en Crema', 'Fórmula sin aluminio en envase de vidrio retornable.', 10.80, 13.50, 50, 20),
            ],
            'Cosmética Natural': [
                ('Crema Facial de Aloe', 'Hidratante diaria con aloe vera de cultivo ecológico certificado.', 21.90, 29.90, 30, 9),
                ('Aceite Corporal de Almendras', 'Prensado en frío, sin perfumes sintéticos. 200 ml.', 17.60, 23.00, 28, 11),
            ],
        },
    },
    'Alimentación Orgánica': {
        '#7a9e3f': {
            'Despensa': [
                ('Café de Origen Tostado', 'Grano arábica de comercio justo, tueste medio. 500 g.', 14.90, 18.90, 70, 41),
                ('Miel Cruda de Montaña', 'Miel sin pasteurizar de apicultores locales. Tarro de 500 g.', 12.30, 16.00, 55, 27),
                ('Pasta Integral de Espelta', 'Elaboración artesanal con espelta ecológica. 500 g.', 5.40, 7.20, 100, 48),
            ],
            'Snacks Saludables': [
                ('Mix de Frutos Secos', 'Almendras, nueces y anacardos sin sal ni aceites añadidos. 300 g.', 9.80, 12.50, 90, 52),
                ('Chips de Coco Tostado', 'Sin azúcar añadido, deshidratado a baja temperatura. 150 g.', 6.25, 8.90, 75, 33),
            ],
        },
    },
    'Moda Ecológica': {
        '#4a6fa5': {
            'Ropa': [
                ('Camiseta de Algodón Orgánico', 'Tejido GOTS certificado, tinte natural. Unisex.', 24.90, 34.90, 40, 16),
                ('Sudadera de Algodón Reciclado', 'Fabricada con hilo reciclado post-consumo. Corte relajado.', 45.00, 59.00, 22, 7),
            ],
            'Accesorios': [
                ('Mochila de Lona Reciclada', 'Confeccionada con lonas publicitarias recuperadas. 18 L.', 52.00, 69.00, 15, 4),
                ('Gorra de Cáñamo', 'Fibra de cáñamo de bajo consumo hídrico. Talla ajustable.', 19.50, 25.00, 35, 13),
            ],
        },
    },
    'Jardinería y Huerto': {
        '#2f6f4e': {
            'Cultivo en Casa': [
                ('Kit de Huerto Urbano', 'Macetas biodegradables, sustrato y 6 variedades de semillas.', 29.90, 39.90, 20, 6),
                ('Semillas Ecológicas Variadas', 'Pack de 10 sobres de semillas no híbridas de temporada.', 13.40, 17.00, 65, 24),
            ],
            'Compostaje': [
                ('Compostera de Interior', 'Cubo hermético con filtro de carbón activo. 8 L.', 38.50, 49.90, 18, 5),
                ('Activador de Compost Natural', 'Mezcla de microorganismos que acelera la descomposición. 1 kg.', 11.90, 15.50, 42, 19),
            ],
        },
    },
}

IMAGES_PER_PRODUCT = 2


class Command(BaseCommand):
    help = 'Crea categorías y productos de prueba con imágenes generadas.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--flush',
            action='store_true',
            help='Elimina productos y categorías existentes antes de sembrar.',
        )
        parser.add_argument(
            '--no-images',
            action='store_true',
            help='No genera imágenes para los productos.',
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if options['flush']:
            deleted_products = Product.objects.count()
            deleted_categories = Category.objects.count()
            Product.objects.all().delete()
            Category.objects.all().delete()
            self.stdout.write(
                self.style.WARNING(
                    f'Eliminados {deleted_products} productos y {deleted_categories} categorías.'
                )
            )

        created_categories = 0
        created_products = 0
        created_images = 0

        for parent_name, palette in CATALOG.items():
            for color, subcategories in palette.items():
                parent, was_created = Category.objects.get_or_create(name=parent_name)
                created_categories += int(was_created)

                for sub_name, products in subcategories.items():
                    subcategory, was_created = Category.objects.get_or_create(
                        name=sub_name,
                        defaults={'parent': parent},
                    )
                    if not was_created and subcategory.parent_id != parent.id:
                        subcategory.parent = parent
                        subcategory.save(update_fields=['parent'])
                    created_categories += int(was_created)

                    for name, description, price, compare_price, quantity, sold in products:
                        product, was_created = Product.objects.get_or_create(
                            name=name,
                            defaults={
                                'description': description,
                                'price': price,
                                'compare_price': compare_price,
                                'category': subcategory,
                                'quantity': quantity,
                                'sold': sold,
                                'active': True,
                            },
                        )
                        if not was_created:
                            self.stdout.write(f'  = {name} (ya existía)')
                            continue

                        created_products += 1
                        self.stdout.write(
                            f'  + {parent_name} / {sub_name} / {name} — {price} €'
                        )

                        if options['no_images']:
                            continue

                        for index in range(IMAGES_PER_PRODUCT):
                            image_file = self._build_placeholder(name, color, index)
                            ProductImage.objects.create(product=product, image=image_file)
                            created_images += 1

        self.stdout.write(
            self.style.SUCCESS(
                f'Listo: {created_categories} categorías, {created_products} productos, '
                f'{created_images} imágenes.'
            )
        )

    def _build_placeholder(self, product_name, base_color, index):
        """Genera un PNG con el nombre del producto sobre un fondo de color."""
        width, height = 800, 800
        shade = self._shade(base_color, factor=1.0 - index * 0.18)
        image = Image.new('RGB', (width, height), shade)
        draw = ImageDraw.Draw(image)

        # Franjas decorativas para diferenciar visualmente cada imagen.
        rng = random.Random(f'{product_name}-{index}')
        for _ in range(6):
            y = rng.randint(0, height)
            thickness = rng.randint(10, 45)
            draw.rectangle(
                [(0, y), (width, y + thickness)],
                fill=self._shade(base_color, factor=1.25),
            )

        lines = self._wrap(product_name, 18)
        text = '\n'.join(lines + [f'#{index + 1}'])
        draw.multiline_text(
            (width / 2, height / 2),
            text,
            fill=(255, 255, 255),
            anchor='mm',
            align='center',
            spacing=12,
        )

        buffer = io.BytesIO()
        image.save(buffer, format='PNG')
        slug = product_name.lower().replace(' ', '_')
        return ContentFile(buffer.getvalue(), name=f'{slug}_{index + 1}.png')

    @staticmethod
    def _shade(hex_color, factor):
        r, g, b = (int(hex_color[i:i + 2], 16) for i in (1, 3, 5))
        return tuple(min(255, max(0, int(channel * factor))) for channel in (r, g, b))

    @staticmethod
    def _wrap(text, width):
        words, lines, current = text.split(), [], ''
        for word in words:
            candidate = f'{current} {word}'.strip()
            if len(candidate) > width and current:
                lines.append(current)
                current = word
            else:
                current = candidate
        if current:
            lines.append(current)
        return lines
