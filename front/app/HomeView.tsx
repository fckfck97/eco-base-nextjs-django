"use client";

import Layout from "@/hocs/Layout";
import { useEffect, useState } from "react";
import Banner from "@/components/home/Banner";
import BrandBenefits from "@/components/home/BrandBenefits";
import CategoryShowcase from "@/components/home/CategoryShowcase";
import ProductsArrival from "@/components/home/ProductsArrival";
import ProductsSold from "@/components/home/ProductsSold";
import ShopStory from "@/components/home/ShopStory";
import { useCategories } from "@/context/CategoriesContext";
import * as productsApi from "@/lib/api/products";
import type { Product } from "@/lib/types";

const Home = () => {
  const { categories } = useCategories();
  const [productsArrival, setProductsArrival] = useState<Product[]>([]);
  const [productsSold, setProductsSold] = useState<Product[]>([]);

  useEffect(() => {
    window.scrollTo(0, 0);

    const load = async () => {
      try {
        setProductsArrival(await productsApi.getProductsByArrival());
      } catch {
        // Sin novedades la sección queda vacía; el resto de la home sigue viva.
      }

      try {
        setProductsSold(await productsApi.getProductsBySold(4));
      } catch {
        // Ídem para los más vendidos.
      }
    };

    void load();
  }, []);

  return (
    <Layout>
      <Banner categories={categories} />
      <BrandBenefits />
      <CategoryShowcase categories={categories} />
      <ProductsArrival data={productsArrival} />
      <ShopStory />
      <ProductsSold data={productsSold} />
    </Layout>
  );
};

export default Home;
