import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { Splash } from "@/components/prep/Frame";

const PrepApp = lazy(() => import("@/components/prep/PrepApp"));

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EthioCivil Prep — Study & Practice" },
      { name: "description", content: "Prepare for Ethiopian civil service behavioral competency exams in English and Amharic. Study units, test your knowledge and save your progress." },
      { property: "og:title", content: "EthioCivil Prep — Study & Practice" },
      { property: "og:description", content: "English and Amharic competency lessons, unit quizzes and tier-based practice exams, with your progress saved privately." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  return (
    <ClientOnly fallback={<Splash />}>
      <Suspense fallback={<Splash />}>
        <PrepApp />
      </Suspense>
    </ClientOnly>
  );
}
