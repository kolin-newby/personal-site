import { PageMeta } from "@/components/page-meta";
import { ArticleCard } from "@/components/article/article-card";
import { useGetSiteData } from "@/hooks/useGetSiteData";
import type { ArticleSummaryFragment } from "@/generated/graphql";
import Button from "@/components/common/button";
import { useState } from "react";
import { useHasTouch } from "@/common/use-media-query";
import { ArrowDownNarrowWide, ArrowDownWideNarrow } from "lucide-react";

const ContentPage = () => {
  const touch = useHasTouch();
  const { data, isPending } = useGetSiteData();
  const articles = (data?.articles ?? []).filter((article) => article.slug);
  const intro = data?.contentIntro;
  // const [orderBy, setOrderBy] = useState("date");
  const [order, setOrder] = useState("desc");

  const sortContent = (
    a: ArticleSummaryFragment,
    b: ArticleSummaryFragment
  ) => {
    switch (order) {
      case "asc":
        if ((a.publishedAt ?? 0) > (b.publishedAt ?? 0)) return 1;
        if ((a.publishedAt ?? 0) < (b.publishedAt ?? 0)) return -1;
        return 0;
      default:
        if ((a.publishedAt ?? 0) < (b.publishedAt ?? 0)) return 1;
        if ((a.publishedAt ?? 0) > (b.publishedAt ?? 0)) return -1;
        return 0;
    }
  };

  const handleOrderByClick = () => {
    if (order === "asc") setOrder("desc");
    else setOrder("asc");
  };

  return (
    <>
      <PageMeta
        title="Content | Kolin Newby"
        description="Writing and other content by Kolin Newby, a full-stack software engineer in Denver."
        path="/content/"
      />
      <section
        className="relative flex min-h-dvh w-full snap-start flex-col overflow-x-clip px-4 pt-[calc(var(--nav-h)+2rem)] pb-16 lg:px-10"
        id="content"
        aria-labelledby="content-heading"
      >
        <div className="mx-auto w-full max-w-3xl">
          <header className={`mb-8 flex flex-col gap-3 p-5`}>
            <h1 id="content-heading" className="text-3xl font-bold">
              {intro?.title || "Content"}
            </h1>
            {/* A plain textarea in the CMS: keep the line breaks it has. */}
            {intro?.body && (
              <p className="whitespace-pre-line text-gray-700">{intro.body}</p>
            )}
          </header>
          {articles.length > 0 ? (
            <section>
              <div className="flex justify-end p-2">
                <Button
                  gradient={true}
                  backgroundClassName="bg-linear-to-br from-white/30 to-white/40 shadow-sm"
                  className="mt-1 w-max transform cursor-pointer"
                  buttonText={`Order by: ${order === "asc" ? "Oldest" : "Newest"}`}
                  icon={
                    order === "asc" ? (
                      <ArrowDownWideNarrow />
                    ) : (
                      <ArrowDownNarrowWide />
                    )
                  }
                  touch={touch}
                  onClick={handleOrderByClick}
                />
              </div>
              <ul className="flex flex-col gap-6">
                {articles.sort(sortContent).map((article) => (
                  <li key={article.id}>
                    <ArticleCard article={article} />
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            !isPending && <p className="text-gray-600">Nothing here yet.</p>
          )}
        </div>
      </section>
    </>
  );
};

export default ContentPage;
