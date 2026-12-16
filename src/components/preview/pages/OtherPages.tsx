"use client";
import { useStore } from "@/context/StoreContext";
import { EmptyState, PageHead } from "../parts";
import { ProductGrid } from "../ProductCard";

export function WishlistPage() {
  const { wishlist } = useStore();
  return (
    <>
      <PageHead title="Your wishlist" />
      <div className="sf-wrap pb-20">
        {wishlist.length === 0 ? (
          <EmptyState title="Nothing saved yet" text="Press the heart on any product to keep it here." action="Shop all products" to="/shop" />
        ) : (
          <ProductGrid products={wishlist} columns={4} />
        )}
      </div>
    </>
  );
}

export function NotFoundPage() {
  return (
    <div className="sf-wrap py-16">
      <EmptyState title="We could not find that page" text="The link may be old or mistyped." action="Go to the home page" to="/" />
    </div>
  );
}
