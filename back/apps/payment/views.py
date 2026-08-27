from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from apps.cart.models import Cart, CartItem
from apps.coupons.models import FixedPriceCoupon, PercentageCoupon
from apps.orders.models import Order, OrderItem
from apps.product.models import Product
from apps.shipping.models import Shipping
from django.core.mail import send_mail
from decimal import Decimal, ROUND_HALF_UP
import uuid

class GetPaymentTotalView(APIView):
    def get(self, request, format=None):
        user = self.request.user

        tax = 0.18

        shipping_id = request.query_params.get('shipping_id')
        shipping_id = str(shipping_id)

        coupon_name = request.query_params.get('coupon_name')
        coupon_name = str(coupon_name)

        try:
            cart = Cart.objects.get(user=user)

            # Revisar si existen items
            if not CartItem.objects.filter(cart=cart).exists():
                return Response(
                    {'error': 'Necesitas tener artículos en el carrito'},
                    status=status.HTTP_404_NOT_FOUND
                )

            cart_items = CartItem.objects.filter(cart=cart)

            for cart_item in cart_items:
                if not Product.objects.filter(id=cart_item.product.id).exists():
                    return Response(
                        {'error': 'Un producto con el ID proporcionado no existe'},
                        status=status.HTTP_404_NOT_FOUND
                    )
                if int(cart_item.count) > int(cart_item.product.quantity):
                    return Response(
                        {'error': 'No hay suficientes artículos en stock'},
                        status=status.HTTP_200_OK
                    )

            total_amount = 0.0
            total_compare_amount = 0.0

            for cart_item in cart_items:
                total_amount += (float(cart_item.product.price)
                                 * float(cart_item.count))
                total_compare_amount += (float(cart_item.product.compare_price)
                                         * float(cart_item.count))

            total_compare_amount = round(total_compare_amount, 2)
            original_price = round(total_amount, 2)

            # Cupones
            total_after_coupon = total_amount  # Inicializar total después del cupón
            if coupon_name != '':
                # Revisar si el cupón de precio fijo es válido
                if FixedPriceCoupon.objects.filter(name__iexact=coupon_name).exists():
                    fixed_price_coupon = FixedPriceCoupon.objects.get(
                        name=coupon_name
                    )
                    discount_amount = float(fixed_price_coupon.discount_price)
                    if discount_amount < total_amount:
                        total_amount -= discount_amount
                        total_after_coupon = total_amount

                elif PercentageCoupon.objects.filter(name__iexact=coupon_name).exists():
                    percentage_coupon = PercentageCoupon.objects.get(
                        name=coupon_name
                    )
                    discount_percentage = float(
                        percentage_coupon.discount_percentage)

                    if 1 < discount_percentage < 100:
                        total_amount -= (total_amount *
                                         (discount_percentage / 100))
                        total_after_coupon = total_amount

            # Total después del cupón
            total_after_coupon = round(total_after_coupon, 2)

            # Impuesto estimado
            estimated_tax = round(total_amount * tax, 2)

            total_amount += estimated_tax

            shipping_cost = 0.0
            # Verificar que el envío sea válido
            if Shipping.objects.filter(id__iexact=shipping_id).exists():
                # Agregar envío al total
                shipping = Shipping.objects.get(id=shipping_id)
                shipping_cost = shipping.price
                total_amount += float(shipping_cost)

            total_amount = round(total_amount, 2)

            return Response({
                'original_price': f'{original_price:.2f}',
                'total_after_coupon': f'{total_after_coupon:.2f}',
                'total_amount': f'{total_amount:.2f}',
                'total_compare_amount': f'{total_compare_amount:.2f}',
                'estimated_tax': f'{estimated_tax:.2f}',
                'shipping_cost': f'{shipping_cost:.2f}'
            },
                status=status.HTTP_200_OK
            )

        except Exception as e:
            print(e)
            return Response(
                {'error': 'Ocurrió un error al obtener la información total del pago'},
                status=status.HTTP_404_NOT_FOUND
            )


class ProcessPaymentView(APIView):
    def post(self, request, format=None):
        user = self.request.user
        data = self.request.data

        tax = Decimal('0.18')

        shipping_id = data['shipping_id']
        coupon_name = str(data['coupon_name'])

        full_name = data['full_name']
        address_line_1 = data['address_line_1']
        address_line_2 = data['address_line_2']
        city = data['city']
        state_province_region = data['state_province_region']
        postal_zip_code = data['postal_zip_code']
        country_region = data['country_region']
        telephone_number = data['telephone_number']

        # Revisar si los datos de envío son válidos
        if not Shipping.objects.filter(id=shipping_id).exists():
            return Response(
                {'error': 'Opción de envío inválida'},
                status=status.HTTP_404_NOT_FOUND
            )

        cart = Cart.objects.get(user=user)

        # Revisar si el usuario tiene artículos en el carrito
        if not CartItem.objects.filter(cart=cart).exists():
            return Response(
                {'error': 'Necesitas tener artículos en el carrito'},
                status=status.HTTP_404_NOT_FOUND
            )

        cart_items = CartItem.objects.filter(cart=cart)

        # Revisar si hay stock suficiente
        for cart_item in cart_items:
            if not Product.objects.filter(id=cart_item.product.id).exists():
                return Response(
                    {'error': 'La transacción falló, un ID de producto no existe'},
                    status=status.HTTP_404_NOT_FOUND
                )
            if int(cart_item.count) > int(cart_item.product.quantity):
                return Response(
                    {'error': 'No hay suficientes artículos en stock'},
                    status=status.HTTP_200_OK
                )

        total_amount = Decimal('0.00')

        for cart_item in cart_items:
            product_price = Decimal(str(cart_item.product.price))
            product_count = Decimal(str(cart_item.count))
            total_amount += product_price * product_count

        # Cupones
        if coupon_name != '':
            if FixedPriceCoupon.objects.filter(name__iexact=coupon_name).exists():
                fixed_price_coupon = FixedPriceCoupon.objects.get(
                    name=coupon_name
                )
                discount_amount = Decimal(str(fixed_price_coupon.discount_price))

                if discount_amount < total_amount:
                    total_amount -= discount_amount

            elif PercentageCoupon.objects.filter(name__iexact=coupon_name).exists():
                percentage_coupon = PercentageCoupon.objects.get(
                    name=coupon_name
                )
                discount_percentage = Decimal(str(percentage_coupon.discount_percentage))

                if 1 < discount_percentage < 100:
                    total_amount -= (total_amount * (discount_percentage / Decimal('100')))

        estimated_tax = total_amount * tax
        total_amount += estimated_tax

        shipping = Shipping.objects.get(id=shipping_id)

        shipping_name = shipping.name
        shipping_time = shipping.time_to_delivery
        shipping_price = Decimal(str(shipping.price))

        total_amount += shipping_price
        total_amount = total_amount.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

        # Sin pasarela de pago: la orden se registra pendiente de cobro.
        transaction_id = f'ORD-{uuid.uuid4().hex[:16].upper()}'

        # Procesar el pedido
        for cart_item in cart_items:
            update_product = Product.objects.get(id=cart_item.product.id)

            # Actualizar cantidad después de la compra
            quantity = int(update_product.quantity) - int(cart_item.count)

            # Obtener cantidad de producto vendido
            sold = int(update_product.sold) + int(cart_item.count)

            # Actualizar el producto
            Product.objects.filter(id=cart_item.product.id).update(
                quantity=quantity, sold=sold
            )

        # Crear orden
        try:
            order_instance = Order.objects.create(
                user=user,
                transaction_id=transaction_id,
                amount=total_amount,
                full_name=full_name,
                address_line_1=address_line_1,
                address_line_2=address_line_2,
                city=city,
                state_province_region=state_province_region,
                postal_zip_code=postal_zip_code,
                country_region=country_region,
                telephone_number=telephone_number,
                shipping_name=shipping_name,
                shipping_time=shipping_time,
                shipping_price=shipping_price
            )
        except Exception as e:
            print(e)
            return Response(
                {'error': 'Falló al crear la orden'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Crear items de la orden
        for cart_item in cart_items:
            try:
                product = Product.objects.get(id=cart_item.product.id)

                OrderItem.objects.create(
                    product=product,
                    order=order_instance,
                    name=product.name,
                    price=Decimal(str(cart_item.product.price)),
                    count=cart_item.count
                )
            except Exception as e:
                print(e)
                return Response(
                    {'error': 'La orden fue creada, pero falló al crear un artículo de la orden'},
                    status=status.HTTP_404_NOT_FOUND
                )

        # Enviar correo electrónico de confirmación
        try:
            send_mail(
                'Detalles de tu Orden',
                'Hola ' + full_name + ','
                + '\n\n¡Hemos recibido tu orden!'
                + '\n\nDanos un tiempo para procesar tu orden y enviártela.'
                + '\n\nPuedes acceder a tu panel de usuario para revisar el estado de tu orden.'
                + '\n\nAtentamente,'
                + '\nTu Tienda',
                settings.DEFAULT_FROM_EMAIL,
                [user.email],
                fail_silently=False
            )
        except Exception as e:
            print(e)
            return Response(
                {'error': 'La orden fue creada, pero falló al enviar el correo electrónico'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Vaciar carrito de compras
        try:
            CartItem.objects.filter(cart=cart).delete()
            Cart.objects.filter(user=user).update(total_items=0)
        except Exception as e:
            print(e)
            return Response(
                {'error': 'La orden fue creada, pero falló al vaciar el carrito'},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response(
            {'success': 'La orden fue creada', 'transaction_id': transaction_id},
            status=status.HTTP_200_OK
        )
