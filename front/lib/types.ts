/**
 * Tipos del dominio, derivados de los serializers de Django en `back/apps/`.
 * Los identificadores son UUID (string) y los `DecimalField` llegan
 * serializados como string por DRF.
 */

/** `apps/category/serializers.py` → CategorySerializer */
export interface Category {
  id: string;
  name: string;
  parent: string | null;
  parent_name: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Nodo del árbol de categorías que consume el menú de navegación.
 *
 * Ojo: `ListCategoriesView` (`back/apps/category/views.py`) no usa el
 * serializer — arma el dict a mano y solo devuelve `id`, `name` y
 * `sub_categories`. No es un `Category` completo, por eso no lo extiende.
 */
export interface CategoryWithChildren {
  id: string;
  name: string;
  sub_categories: CategoryWithChildren[];
}

/** `apps/product/serializers.py` → ProductImageSerializer */
export interface ProductImage {
  id: string;
  image: string;
  date_created: string;
}

/** `apps/product/serializers.py` → ProductSerializer */
export interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  compare_price: string;
  category: string | Category;
  quantity: number;
  sold: number;
  date_created: string;
  get_thumbnail: string;
  active: boolean;
  images?: ProductImage[];
  /** Media y total de reseñas calculados por el serializer. */
  average_rating?: number;
  review_count?: number;
}

/** Ítem del carrito. Existe tanto en localStorage como en la API. */
export interface CartItem {
  id?: string;
  product: Product;
  count: number;
}

/** Ítem de la lista de deseos. */
export interface WishlistItem {
  id?: string;
  product: Product;
}

/** `apps/shipping/serializers.py` → ShippingSerializer (fields = '__all__') */
export interface Shipping {
  id: string;
  name: string;
  time_to_delivery: string;
  price: string;
  created_at: string;
  updated_at: string;
}

/** `apps/user_profile/serializers.py` → UserProfileSerializer (fields = '__all__') */
export interface UserProfile {
  id: string;
  user: string;
  photo: string | null;
  address_line_1: string;
  address_line_2: string;
  city: string;
  state_province_region: string;
  zipcode: string;
  phone: string;
  country_region: string;
}

/** Usuario devuelto por Djoser (`apps/user/serializers.py`). */
export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  is_active?: boolean;
  is_staff?: boolean;
}

/** Estados de pedido: `Order.OrderStatus` en `apps/orders/models.py`. */
export type OrderStatus =
  | "not_processed"
  | "processed"
  | "shipping"
  | "delivered"
  | "cancelled";

/** `apps/orders/serializers.py` → OrderItemSerializer (fields = '__all__') */
export interface OrderItem {
  id: string;
  order: string;
  product?: string;
  name: string;
  price: string;
  count: number;
  date_added?: string;
}

/** `apps/orders/serializers.py` → OrderSerializer (fields = '__all__') */
export interface Order {
  id: string;
  status: OrderStatus;
  user: string;
  transaction_id: string;
  amount: string;
  full_name: string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  state_province_region: string;
  postal_zip_code: string;
  country_region: string;
  telephone_number: string;
  shipping_name: string;
  shipping_time: string;
  shipping_price: string;
  date_issued: string;
  items?: OrderItem[];
}

/** `apps/reviews/serializers.py` → ReviewSerializer */
export interface Review {
  id: string;
  user: string | User;
  product: string;
  rating: string;
  comment: string;
  date_created: string;
  date_updated: string;
}

/** Cupón de precio fijo o porcentual (`apps/coupons/models.py`). */
export interface Coupon {
  id: string;
  name: string;
  discount_price?: string;
  discount_percentage?: number;
  created_at: string;
  updated_at: string;
}

/** Alerta efímera de la interfaz (`context/AlertContext.tsx`). */
export interface Alert {
  id: string;
  msg: string;
  alertType: string;
}

/** Respuesta paginada de DRF con `LimitOffsetPagination`. */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
