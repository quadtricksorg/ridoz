import { createFileRoute } from "@tanstack/react-router";
import { ProductShowcaseSlider } from "@/components/showcase/product-showcase-slider";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/showcase")({
  // Same slider as the homepage — kept out of the index so "/" is the one RIDOZ result.
  head: () =>
    pageHead({
      title: "Innerwear Colour Showcase | RIDOZ",
      description: "Browse RIDOZ bras, panties, boxers, briefs and vests colour by colour.",
      path: "/showcase",
      robots: "noindex, follow",
    }),
  component: ShowcasePage,
});

function ShowcasePage() {
  return (
    <main className="min-h-screen w-full bg-background text-foreground overflow-x-clip">
      <ProductShowcaseSlider />
    </main>
  );
}

