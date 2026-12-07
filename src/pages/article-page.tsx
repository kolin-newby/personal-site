import { Link } from "react-router";
import { PageMeta } from "@/components/page-meta";
import { ArticleBody } from "@/components/article/article-body";
import { KeywordList } from "@/components/article/keyword-list";
import type { Element as DocumentElement } from "@/components/document-renderer";
import { useGetArticle } from "@/hooks/useGetArticle";
import { responsiveImage } from "@/common/image-url";
import { formatTimestamp } from "@/common/format-date";
import type { Route } from "./+types/article-page";

const backLink = (
  <Link to="/content" className="text-sm text-gray-600 hover:text-gray-900">
    ← All content
  </Link>
);

const Article = ({ slug }: { slug: string }) => {
  const { data: article, isPending, isError } = useGetArticle(slug);

  if (!article) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <PageMeta
          title="Content | Kolin Newby"
          description="Writing and other content by Kolin Newby, a full-stack software engineer in Denver."
          path={`/content/${slug}/`}
        />
        {backLink}
        {!isPending && (
          <p className="mt-6 text-gray-600">
            {isError
              ? "This article couldn't be loaded. Try again later."
              : "There's no article here. It may have been moved or unpublished."}
          </p>
        )}
      </div>
    );
  }

  const { title, summary, publishedAt, coverImage, keywords } = article;
  const cover = coverImage?.image;

  return (
    <article
      className="mx-auto w-full max-w-4xl"
      aria-labelledby="article-heading"
    >
      <PageMeta
        title={`${title} | Kolin Newby`}
        description={
          summary || `${title}, by Kolin Newby, a software engineer in Denver.`
        }
        path={`/content/${slug}/`}
      />
      <header className="mb-8 flex flex-col gap-3">
        {backLink}
        <h1 id="article-heading" className="text-3xl font-bold md:text-4xl">
          {title}
        </h1>
        {publishedAt && (
          <time dateTime={publishedAt} className="text-sm text-gray-600">
            {formatTimestamp(publishedAt)}
          </time>
        )}
        <KeywordList keywords={keywords} />
        {summary && <p className="text-lg text-gray-700">{summary}</p>}
      </header>
      {cover && (
        <img
          {...responsiveImage(cover.url)}
          // Matches the article's max-w-4xl (56rem = 896px).
          sizes="(min-width: 1024px) 896px, 100vw"
          width={cover.width}
          height={cover.height}
          alt={coverImage.altText ?? ""}
          // The first thing on the page, so it loads right away.
          fetchPriority="high"
          className="mb-10 block h-auto w-full max-w-full rounded-md"
        />
      )}
      <ArticleBody
        document={(article.content?.document as DocumentElement[]) ?? []}
        furtherReading={article.furtherReading ?? []}
      />
    </article>
  );
};

// Prerendered for each published article (react-router.config.ts), with the
// article in the query cache from the root loader. The browser then
// refetches it like the site data.
const ArticlePage = ({ params }: Route.ComponentProps) => (
  // Scrolls freely: no snap-start, since an article is taller than the
  // screen and snapping would fight reading it.
  <div className="w-full px-4 pt-[calc(var(--nav-h)+2rem)] pb-16 lg:px-10">
    <Article slug={params.slug} />
  </div>
);

export default ArticlePage;
