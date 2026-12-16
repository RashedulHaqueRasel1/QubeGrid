"use client";
import { useTheme } from "@/context/ThemeContext";
import { CollectionCard } from "../HomeSections";
import { EmptyState, PageHead } from "../parts";

export function CollectionsPage() {
  const { collectionsPage, collections } = useTheme().settings;
  return (
    <>
      <PageHead title={collectionsPage.heading} text={collectionsPage.description} />
      <div className="sf-wrap pb-20">
        {collections.length === 0 ? (
          <EmptyState title="No collections yet" action="Shop all products" to="/shop" />
        ) : (
          <div className="grid gap-x-6 gap-y-10 @2xl:grid-cols-2 @4xl:gap-y-12">
            {collections.map((c) => (
              <CollectionCard key={c.id} collection={c} wide />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
