"use client";

import Layout from "@/hocs/Layout";
import { useParams } from "next/navigation";
import { InfinitySpin } from "react-loader-spinner";
import { useEffect, useState } from "react";
import ImageGallery from "@/components/product/ImageGallery";
import WishlistHeart from "@/components/product/WishlistHeart";
import Stars from "@/components/product/Stars";
import StarsReview from "@/components/product/StarsReview";
import { IconCheck, IconRefresh, IconShieldCheck, IconTrash, IconTruckDelivery, IconX } from "@tabler/icons-react";
import { useAlert } from "@/context/AlertContext";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useShopPrompts } from "@/hooks/useShopPrompts";
import * as productsApi from "@/lib/api/products";
import * as reviewsApi from "@/lib/api/reviews";
import type { ProductReview } from "@/lib/api/reviews";
import type { Product } from "@/lib/types";
import { productGallery } from "@/lib/productAssets";
import { formatMoney } from "@/lib/format";

/** Formulario de reseña: la valoración se elige con las estrellas. */
interface ReviewFormData {
  comment: string;
  rating: number;
}

const ProductDetail = () => {
  const { isAuthenticated } = useAuth();
  const { setAlert } = useAlert();
  const { addItem, refresh } = useCart();
  const {
    items: wishlist,
    addItem: addWishlistItem,
    removeItem: removeWishlistItem,
    refresh: refreshWishlist,
  } = useWishlist();

  const { promptCartAdded, promptWishlistAdded, promptLoginForWishlist } =
    useShopPrompts();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [review, setReview] = useState<ProductReview | null>(null);
  const [loading, setLoading] = useState(false);
  const [filterRating, setFilterRating] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [wishlistUpdated, setWishlistUpdated] = useState(false);

  /** Añadir conserva al usuario en la ficha y confirma con un toast global. */
  const addToCart = async () => {
    if (!product || product.quantity <= 0) return;

    setLoading(true);
    await addItem(product);
    // `refresh` sustituye a get_items + get_total + get_item_total.
    await refresh();
    setLoading(false);

    await promptCartAdded(product.name);
  };

  /**
   * Favoritos solo funciona con sesión: sin ella se ofrece ir al login y el
   * corazón no cambia de estado (devuelve `false`).
   */
  const addToWishlist = async (): Promise<boolean> => {
    if (!product) return false;

    if (!isAuthenticated) {
      await promptLoginForWishlist();
      return false;
    }

    const isPresent = (wishlist ?? []).some(
      (item) => item.product.id.toString() === product.id.toString()
    );

    if (isPresent) {
      await removeWishlistItem(product.id);
      setAlert("Quitado de favoritos", "green");
    } else {
      await removeWishlistItem(product.id);
      await addWishlistItem(product.id);
    }

    await refreshWishlist();
    setWishlistUpdated(!wishlistUpdated);

    // Sin `await`: el corazón se pinta ya y el aviso aparece encima.
    if (!isPresent) void promptWishlistAdded(product.name);

    return true;
  };

  const params = useParams<{ productId: string }>();
  const productId = params.productId;

  useEffect(() => {
    window.scrollTo(0, 0);

    const load = async () => {
      try {
        setProduct(await productsApi.getProduct(productId));
      } catch {
        // Producto inexistente: la ficha se queda sin datos.
      }
    };

    void load();
    void refreshWishlist();
  }, [productId, refreshWishlist]);

  useEffect(() => {
    const load = async () => {
      try {
        setReviews(await reviewsApi.getReviews(productId));
      } catch {
        setReviews([]);
      }
    };

    void load();
  }, [productId]);

  useEffect(() => {
    const load = async () => {
      try {
        setReview(await reviewsApi.getReview(productId));
      } catch {
        // Sin sesión (o sin reseña propia) no hay nada que editar.
        setReview(null);
      }
    };

    void load();
  }, [productId]);

  const [formData, setFormData] = useState<ReviewFormData>({
    comment: "",
    rating: 0,
  });

  const { comment, rating } = formData;

  const onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) =>
    setFormData({ ...formData, comment: e.target.value });

  const leaveReview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (rating !== null) {
      try {
        const created = await reviewsApi.createReview(productId, {
          rating,
          comment,
        });
        setReview(created.review);
        setReviews(created.reviews);
      } catch {
        setReview(null);
      }
    }
  };

  const updateReview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (rating !== null) {
      try {
        const updated = await reviewsApi.updateReview(productId, {
          rating,
          comment,
        });
        setReview(updated.review);
        setReviews(updated.reviews);
      } catch {
        // El fallo dejaba la reseña anterior tal y como estaba.
      }
    }
  };

  const deleteReview = async () => {
    try {
      setReviews(await reviewsApi.deleteReview(productId));
      setReview(null);
    } catch {
      // Si no se pudo borrar se conserva lo que hubiera.
    }
    setFormData({
      comment: "",
      rating: 0,
    });
    setShowForm(false);
  };
  const filterReviewsHandler = async (numStars: number) => {
    setFilterRating(numStars);
    try {
      setReviews(await reviewsApi.filterReviews(productId, numStars));
    } catch {
      // El filtro fallido no tocaba la lista.
    }
  };

  const getReviews = async () => {
    try {
      setReviews(await reviewsApi.getReviews(productId));
    } catch {
      setReviews([]);
    }
  };

  const price = product ? parseFloat(product.price) : 0;
  const compare = product ? parseFloat(product.compare_price) : 0;
  const discount = compare > price ? Math.round((1 - price / compare) * 100) : 0;
  const inStock = (product?.quantity ?? 0) > 0;
  const average =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length
      : 0;

  return (
    <Layout>
      <div className="section-shell py-8 lg:py-10">
        <nav className="mb-5 flex flex-wrap items-center gap-2 text-[12.5px] text-muted">
          <a href="/shop" className="hover:text-ink">
            Catálogo
          </a>
          <span>›</span>
          <span className="text-ink">{product?.name}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <ImageGallery
            photo={product ? productGallery(product.name, product.images) : []}
          />

          {/* Información del producto */}
          <div className="glass flex flex-col gap-5 rounded-[1.3rem] p-5 sm:p-7 lg:sticky lg:top-28 lg:self-start">
            <div className="flex flex-col gap-2.5">
              {typeof product?.category !== "string" && product?.category?.name && (
                <span className="eyebrow">{product.category.name}</span>
              )}
              <h1 className="text-[32px] font-extrabold leading-tight text-ink [text-wrap:pretty]">
                {product?.name}
              </h1>
              {reviews.length > 0 && (
                <div className="flex items-center gap-2.5">
                  <Stars rating={average} />
                  <span className="text-[13px] text-muted">
                    {average.toFixed(1)} · {reviews.length}{" "}
                    {reviews.length === 1 ? "reseña" : "reseñas"}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-display text-[34px] font-extrabold text-ink">
                {formatMoney(price)}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-[17px] text-faint line-through">
                    {formatMoney(compare)}
                  </span>
                  <span className="badge-ok">
                    Ahorras {formatMoney(compare - price)}
                  </span>
                </>
              )}
            </div>

            <div
              className="max-w-[60ch] text-[15px] leading-relaxed text-body [&_p]:mb-3"
              dangerouslySetInnerHTML={{ __html: product?.description ?? "" }}
            />

            <div
              className={`flex w-fit items-center gap-2.5 rounded-ctl px-3.5 py-2.5 ${
                inStock ? "bg-brand-50 text-brand-700" : "bg-danger-soft text-danger"
              }`}
            >
              {inStock ? (
                <IconCheck className="h-[17px] w-[17px]" />
              ) : (
                <IconX className="h-[17px] w-[17px]" />
              )}
              <span className="text-[13.5px] font-semibold">
                {inStock
                  ? `Disponible — ${product?.quantity} en inventario`
                  : "Sin inventario"}
              </span>
            </div>

            <div className="h-px bg-line" />

            <div className="flex items-center gap-3">
              {loading ? (
                <button type="button" className="btn-primary btn-lg flex-1" disabled>
                  <InfinitySpin color="#1A2E05" width="90" />
                </button>
              ) : (
                inStock && (
                  <>
                    <button
                      type="button"
                      onClick={addToCart}
                      className="btn-primary btn-lg flex-1"
                    >
                      Agregar al carrito
                    </button>
                    {product && (
                      <WishlistHeart
                        product={product}
                        addToWishlist={addToWishlist}
                        wishlistUpdated={wishlistUpdated}
                      />
                    )}
                  </>
                )
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-line pt-4">
              {[
                [IconTruckDelivery, "Envío claro"],
                [IconRefresh, "Cambios 30 días"],
                [IconShieldCheck, "Compra segura"],
              ].map(([BenefitIcon, label]) => {
                const Icon = BenefitIcon as typeof IconCheck;
                return (
                  <div key={String(label)} className="flex flex-col items-center gap-1.5 rounded-[0.7rem] bg-surface px-2 py-3 text-center">
                    <Icon className="h-[17px] w-[17px] text-brand-700" />
                    <span className="text-[10.5px] font-semibold text-body">{String(label)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Reseñas */}
        <section className="mt-14 rounded-[1.3rem] border border-line bg-white p-5 shadow-[0_1px_2px_rgba(16,20,16,0.035)] sm:p-8 lg:mt-20">
          <div className="grid gap-10 lg:grid-cols-[300px_1fr]">
            <div className="flex flex-col gap-4">
              <h2 className="text-xl font-extrabold text-ink">Reseñas</h2>

              <div className="flex flex-col gap-3">
                <span className="label">Filtrar por valoración</span>
                <StarsReview
                  rating={filterRating}
                  onClick={(star) => {
                    setFilterRating(star);
                    filterReviewsHandler(star);
                  }}
                  interactive={true}
                />
                <button
                  type="button"
                  className="btn-ghost btn-sm w-fit"
                  onClick={() => {
                    setFilterRating(0);
                    void getReviews();
                  }}
                >
                  Mostrar todas
                </button>
              </div>

              {isAuthenticated && (
                <>
                  <button
                    type="button"
                    className="btn-dark btn-sm w-fit"
                    onClick={() => setShowForm(!showForm)}
                  >
                    {showForm ? "Ocultar formulario" : "Escribir reseña"}
                  </button>

                  {showForm && (
                    <form
                      onSubmit={(e) =>
                        review && review.id ? updateReview(e) : leaveReview(e)
                      }
                      className="card flex flex-col gap-3.5 p-4"
                    >
                      <label className="field">
                        <span className="label">
                          {review && review.id ? "Actualizar comentario" : "Tu comentario"}
                        </span>
                        <textarea
                          rows={4}
                          name="comment"
                          id="comment"
                          required
                          value={comment}
                          onChange={onChange}
                          className="input h-auto py-2.5 leading-relaxed"
                        />
                      </label>

                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            aria-label={`${star} estrellas`}
                            onClick={() => setFormData({ ...formData, rating: star })}
                            className={`text-2xl leading-none ${
                              rating >= star ? "text-[#F59E0B]" : "text-line-strong"
                            }`}
                          >
                            ★
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button type="submit" className="btn-primary btn-sm">
                          {review && review.id ? "Actualizar" : "Enviar"}
                        </button>
                        {review && review.id && (
                          <button
                            type="button"
                            onClick={deleteReview}
                            aria-label="Eliminar mi reseña"
                            className="btn-icon-danger"
                          >
                            <IconTrash className="h-[15px] w-[15px]" />
                          </button>
                        )}
                      </div>
                    </form>
                  )}
                </>
              )}
            </div>

            <div className="flex flex-col gap-5">
              {reviews.length === 0 ? (
                <p className="text-sm text-muted">
                  Todavía no hay reseñas de este producto.
                </p>
              ) : (
                reviews.map((reviewItem, index) => (
                  <div key={index} className="flex gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[13px] font-bold text-brand-700">
                      {String(reviewItem.user).slice(0, 2).toUpperCase()}
                    </span>
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-[13.5px] font-semibold text-ink">
                          {reviewItem.user}
                        </span>
                        <Stars rating={Number(reviewItem.rating)} />
                      </div>
                      <p className="max-w-[58ch] text-[13.5px] leading-relaxed text-body">
                        {reviewItem.comment}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default ProductDetail;
