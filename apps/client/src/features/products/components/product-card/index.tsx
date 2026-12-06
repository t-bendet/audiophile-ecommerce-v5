import {
  ProductCardContext,
  type ProductDetails,
} from "@/features/products/components/product-card/context";
import ProductActions from "@/features/products/components/product-card/product-actions";
import ProductDescription from "@/features/products/components/product-card/product-description";
import ProductNewIndicator from "@/features/products/components/product-card/product-new-indicator";
import ProductPrice from "@/features/products/components/product-card/product-price";
import ProductTitle from "@/features/products/components/product-card/product-title";
import { cn } from "@/lib/cn";
import React from "react";

interface ProductCardProps {
  children: React.ReactNode;
  classes?: string;
  product: ProductDetails;
}

export default function ProductCard({
  children,
  classes,
  product,
}: ProductCardProps) {
  return (
    <ProductCardContext.Provider value={product}>
      <article
        className={cn(
          "flex flex-col items-center justify-center space-y-4 text-center lg:items-start lg:text-left",
          classes,
        )}
      >
        {children}
      </article>
    </ProductCardContext.Provider>
  );
}

ProductCard.displayName = "ProductCard";

ProductCard.NewIndicator = ProductNewIndicator;
ProductCard.Title = ProductTitle;
ProductCard.Description = ProductDescription;
ProductCard.Price = ProductPrice;
ProductCard.Actions = ProductActions;
